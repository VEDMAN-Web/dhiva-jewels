import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { db, out } from './db.js';
import { HttpError, notFound, parse } from './http.js';
import { Items, Message, NewOrder, Subscribe, Track, Visit } from './shapes.js';
import { countVisit } from './traffic.js';
import { totals } from './offer.js';
import { refreshStore } from './store.js';
import { shareUrl } from './share.js';

export const router = Router();
const live = { status: 'live' };
const inOrder = { order: 1, _id: 1 };
export const getSettings = async () => out(await db.collection('settings').findOne({ _id: 'main' }));

const inCollection = (c) => {
  const any = [{ category: c.slug }, { collections: c.slug }];
  const r = {};
  if (c.rule?.maxPrice) r.price = { $lte: c.rule.maxPrice };
  if (c.rule?.tone) r.tone = c.rule.tone;
  if (Object.keys(r).length) any.push(r);
  return { ...live, $or: any };
};

const withShare = async (kind, d) => ({ ...out(d), share: shareUrl(kind, d, await getSettings()) });

router.get('/settings', async (req, res) => {
  const [settings, home] = await Promise.all([getSettings(), db.collection('pages').findOne({ key: 'home' })]);
  home.sections = home.sections.filter((s) => s.live);
  res.json({ ...settings, share: shareUrl('page', home, settings) });
});

router.get('/pages', async (req, res) => {
  const pages = await db.collection('pages').find(live, { projection: { key: 1, path: 1, name: 1, updatedAt: 1, seo: 1 } }).toArray();
  res.json(pages.map(out));
});
router.get('/pages/:key', async (req, res) => {
  const page = await db.collection('pages').findOne({ key: req.params.key, ...live });
  if (!page) throw notFound();
  const shown = { ...page, sections: page.sections.filter((s) => s.live) };
  res.json(await withShare('page', shown));
});

router.get('/products', async (req, res) => {
  const { collection, ids, q } = req.query;
  const limit = Math.min(Number(req.query.limit) || 500, 500);
  if (typeof ids === 'string') {
    const slugs = ids.split(',').slice(0, 60);
    const found = new Map((await db.collection('products').find({ ...live, slug: { $in: slugs } }).toArray()).map((p) => [p.slug, p]));
    return res.json(slugs.filter((s) => found.has(s)).map((s) => out(found.get(s))));
  }
  let filter = live;
  if (typeof collection === 'string') {
    const c = await db.collection('collections').findOne({ slug: collection, ...live });
    if (!c) throw notFound('Collection');
    filter = inCollection(c);
  }
  if (typeof q === 'string' && q.trim()) {
    const word = new RegExp(q.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter = { $and: [filter, { $or: ['name', 'hook', 'description', 'category', 'collections', 'tone', 'material'].map((k) => ({ [k]: word })) }] };
  }
  res.json((await db.collection('products').find(filter).sort(inOrder).limit(limit).toArray()).map(out));
});
router.get('/products/:slug', async (req, res) => {
  const p = await db.collection('products').findOne({ slug: req.params.slug, ...live });
  if (!p) throw notFound('Product');
  res.json(await withShare('product', p));
});

router.get('/collections', async (req, res) => {
  const list = await db.collection('collections').find(live).sort(inOrder).toArray();
  res.json(await Promise.all(list.map(async (c) => ({ ...out(c), count: await db.collection('products').countDocuments(inCollection(c)) }))));
});
router.get('/collections/:slug', async (req, res) => {
  const c = await db.collection('collections').findOne({ slug: req.params.slug, ...live });
  if (!c) throw notFound('Collection');
  res.json(await withShare('collection', c));
});

router.get('/posts', async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 200, 200);
  res.json((await db.collection('posts').find(live).sort({ publishedAt: -1, order: 1 }).limit(limit).toArray()).map(out));
});
router.get('/posts/:slug', async (req, res) => {
  const p = await db.collection('posts').findOne({ slug: req.params.slug, ...live });
  if (!p) throw notFound('Article');
  res.json(await withShare('post', p));
});
router.get('/redirects', async (req, res) => res.json((await db.collection('redirects').find().toArray()).map(out)));

async function priced(items) {
  const want = new Map();
  for (const i of items) want.set(i.slug, (want.get(i.slug) ?? 0) + i.qty);
  const found = await db.collection('products').find({ ...live, slug: { $in: [...want.keys()] } }).toArray();
  const bySlug = new Map(found.map((p) => [p.slug, p]));
  return [...want].filter(([s]) => bySlug.has(s)).map(([s, qty]) => {
    const p = bySlug.get(s);
    return { slug: s, name: p.name, hook: p.hook, price: p.price, qty, image: p.images[0], stock: p.stock };
  });
}

router.post('/quote', async (req, res) => {
  const items = await priced(parse(Items, req.body?.items));
  res.json({ items, ...totals(items, await getSettings()) });
});

const strict = (limit, windowMs = 15 * 60 * 1000) => rateLimit({ windowMs, limit, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many tries. Please wait a few minutes and try again.' } });

router.post('/orders', strict(20), async (req, res) => {
  const data = parse(NewOrder, req.body);
  const settings = await getSettings();
  if (data.method === 'cod' && !settings.cod) throw new HttpError(400, 'Cash on delivery is not available right now.');
  const items = await priced(data.items);
  if (items.length !== new Set(data.items.map((i) => i.slug)).size) throw new HttpError(409, 'A piece in your bag is no longer available. Please check your bag.');
  const products = db.collection('products');
  const taken = [];
  const giveBack = () => Promise.all(taken.map((i) => products.updateOne({ slug: i.slug }, { $inc: { stock: i.qty } })));
  for (const i of items) {
    const r = await products.updateOne({ slug: i.slug, stock: { $gte: i.qty } }, { $inc: { stock: -i.qty } });
    if (!r.modifiedCount) {
      await giveBack();
      throw new HttpError(409, i.stock > 0 ? `Only ${i.stock} left of ${i.name}. Please lower the number in your bag.` : `${i.name} just sold out. Please remove it from your bag.`);
    }
    taken.push(i);
  }
  try {
    const { seq } = await db.collection('counters').findOneAndUpdate({ _id: 'orders' }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' });
    const number = `DH-${1000 + seq}`;
    const now = new Date();
    const t = totals(items, settings);
    await db.collection('orders').insertOne({
      number, status: 'placed', items: items.map(({ stock, hook, ...i }) => i), customer: data.customer, note: data.note, payment: { method: data.method, paid: false },
      subtotal: t.subtotal, discount: t.discount, delivery: t.delivery, total: t.total, history: [{ status: 'placed', at: now, by: 'Customer' }], adminNote: '', createdAt: now, updatedAt: now,
    });
    res.status(201).json({ number, total: t.total });
    const soldOut = items.filter((i) => i.stock === i.qty).map((i) => `product:${i.slug}`);
    if (soldOut.length) refreshStore('products', ...soldOut);
  } catch (e) {
    await giveBack();
    throw e;
  }
});

router.post('/orders/track', strict(30), async (req, res) => {
  const { number, phone } = parse(Track, req.body);
  const o = await db.collection('orders').findOne({ number, 'customer.phone': phone });
  if (!o) throw new HttpError(404, 'We could not find this order. Check the order number and the phone number you ordered with.');
  const { adminNote, history, ...rest } = out(o);
  res.json({ ...rest, history: history.map(({ status, at }) => ({ status, at })) });
});

// Sent once for every page a visitor opens. Never an error for the visitor.
router.post('/visit', strict(300), async (req, res) => {
  const v = Visit.safeParse(req.body);
  if (v.success) await countVisit(v.data, req.ip, req.get('user-agent'));
  res.status(204).end();
});

router.post('/subscribe', strict(10), async (req, res) => {
  const { phone, source } = parse(Subscribe, req.body);
  const now = new Date();
  await db.collection('subscribers').updateOne({ phone }, { $set: { active: true, updatedAt: now }, $setOnInsert: { source, createdAt: now } }, { upsert: true });
  res.json({ ok: true });
});

router.post('/messages', strict(10), async (req, res) => {
  const now = new Date();
  await db.collection('messages').insertOne({ ...parse(Message, req.body), status: 'new', createdAt: now, updatedAt: now });
  res.json({ ok: true });
});
