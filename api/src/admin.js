import { Router } from 'express';
import { ObjectId } from 'mongodb';
import multer from 'multer';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db, out } from './db.js';
import { HttpError, notFound, parse } from './http.js';
import { Collection, EditAdmin, NewAdmin, OrderUpdate, Page, Post, Product, Redirect, Settings } from './shapes.js';
import { parseSections, sectionTypes } from './sections.js';
import { acceptInvite, checkPassword, hashPassword, login, publicAdmin, requireAdmin, requireOwner } from './auth.js';
import { deleteImage, saveImage, usedIn } from './media.js';
import { refreshStore } from './store.js';
import { getSettings } from './public.js';
import { dayOf, onlineNow, trafficReport } from './traffic.js';

export const router = Router();
const NewPassword = z.string().min(10, 'Use at least 10 letters or numbers').max(200);

router.post('/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, skipSuccessfulRequests: true, keyGenerator: (req) => String(req.body?.email ?? '').toLowerCase().trim(), message: { error: 'Too many wrong tries. Please wait 15 minutes.' } }), async (req, res) => res.json(await login(req.body?.email, req.body?.password)));

router.post('/welcome', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { error: 'Too many tries. Please wait 15 minutes.' } }), async (req, res) => {
  const { code, password } = parse(z.object({ code: z.string().regex(/^[a-f0-9]{48}$/, 'This link is not complete.'), password: NewPassword }), req.body);
  res.json(await acceptInvite(code, password));
});

router.use(requireAdmin);
router.get('/me', (req, res) => res.json(publicAdmin(req.admin)));
router.post('/logout', async (req, res) => { await db.collection('sessions').deleteOne({ _id: req.sessionId }); res.json({ ok: true }); });
router.post('/password', async (req, res) => {
  const { current, next } = parse(z.object({ current: z.string(), next: NewPassword }), req.body);
  if (!(await checkPassword(current, req.admin.password))) throw new HttpError(400, 'Your current password is wrong.', { current: 'Wrong password' });
  await db.collection('admins').updateOne({ _id: req.admin._id }, { $set: { password: await hashPassword(next) } });
  await db.collection('sessions').deleteMany({ adminId: req.admin._id, _id: { $ne: req.sessionId } });
  res.json({ ok: true });
});
router.get('/section-types', (req, res) => res.json(sectionTypes));

const oid = (id) => { if (!ObjectId.isValid(id)) throw notFound('Item'); return new ObjectId(id); };
const word = (q) => new RegExp(String(q).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
const paging = (req, max = 500) => { const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), max); return { limit, skip: (Math.max(Number(req.query.page) || 1, 1) - 1) * limit }; };
async function list(name, filter, sort, req, map = out) {
  const { limit, skip } = paging(req);
  const c = db.collection(name);
  const [items, total] = await Promise.all([c.find(filter).sort(sort).skip(skip).limit(limit).toArray(), c.countDocuments(filter)]);
  return { items: items.map(map), total };
}

const kinds = {
  products: { schema: Product, search: ['name', 'sku', 'slug', 'category'], tags: (d) => ['products', `product:${d.slug}`], path: (d) => `/product/${d.slug}`, gone: (d) => `/jewellery/${d.category}` },
  collections: { schema: Collection, search: ['name', 'slug'], tags: (d) => ['collections', 'products', `collection:${d.slug}`], path: (d) => `/jewellery/${d.slug}`, gone: () => '/jewellery' },
  posts: { schema: Post, search: ['title', 'slug'], tags: (d) => ['posts', `post:${d.slug}`], path: (d) => `/blog/${d.slug}`, gone: () => '/blog' },
  redirects: { schema: Redirect, search: ['from', 'to'], tags: () => ['redirects'] },
  pages: { schema: Page, search: ['name', 'path'], tags: (d) => ['pages', `page:${d.key}`], path: (d) => d.path, gone: () => '/' },
};

// Old addresses keep working: point them (and anything already pointing at them) to the new place.
async function redirect(from, to) {
  if (from === to) return;
  const now = new Date();
  const c = db.collection('redirects');
  await c.deleteMany({ from: to });
  await c.updateMany({ to: from }, { $set: { to, updatedAt: now } });
  await c.updateOne({ from }, { $set: { to, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await refreshStore('redirects');
}

for (const [name, kind] of Object.entries(kinds)) {
  const col = () => db.collection(name);
  const ordered = ['products', 'collections', 'posts'].includes(name);

  router.get(`/${name}`, async (req, res) => {
    const filter = {};
    if (req.query.q) filter.$or = kind.search.map((k) => ({ [k]: word(req.query.q) }));
    if (['live', 'draft'].includes(req.query.status)) filter.status = req.query.status;
    if (name === 'products' && req.query.category) filter.category = String(req.query.category);
    res.json(await list(name, filter, ordered ? { order: 1, _id: 1 } : { _id: 1 }, req));
  });

  if (ordered) router.post(`/${name}/reorder`, async (req, res) => {
    const ids = parse(z.array(z.string()).min(1).max(1000), req.body?.ids).map(oid);
    await col().bulkWrite(ids.map((_id, order) => ({ updateOne: { filter: { _id }, update: { $set: { order } } } })));
    res.json({ ok: true });
    refreshStore(...new Set([name, 'products']));
  });

  router.get(`/${name}/:id`, async (req, res) => {
    const d = await col().findOne({ _id: oid(req.params.id) });
    if (!d) throw notFound('Item');
    res.json(out(d));
  });

  router.post(`/${name}`, async (req, res) => {
    const data = parse(kind.schema, req.body);
    const now = new Date();
    if (name === 'pages') Object.assign(data, { system: false, sections: req.body.sections ? parseSections(req.body.sections) : [] });
    if (name === 'posts' && data.status === 'live') data.publishedAt ??= now;
    const doc = { ...data, createdAt: now, updatedAt: now };
    await col().insertOne(doc);
    if (kind.path) await db.collection('redirects').deleteMany({ from: kind.path(doc) });
    res.status(201).json(out(doc));
    refreshStore(...kind.tags(doc));
  });

  router.put(`/${name}/:id`, async (req, res) => {
    const _id = oid(req.params.id);
    const old = await col().findOne({ _id });
    if (!old) throw notFound('Item');
    const data = parse(kind.schema, { ...req.body, ...(old.system ? { key: old.key, path: old.path, ...(old.key === 'home' ? { status: 'live' } : {}) } : {}) });
    if (name === 'posts' && data.status === 'live') data.publishedAt ??= old.publishedAt ?? new Date();
    const doc = { ...old, ...data, updatedAt: new Date() };
    await col().replaceOne({ _id }, doc);
    if (kind.path && kind.path(old) !== kind.path(doc)) {
      if (['products', 'collections'].includes(name)) await renameLinks(name, old.slug, doc.slug);
      await redirect(kind.path(old), kind.path(doc));
    }
    res.json(out(doc));
    refreshStore(...new Set([...kind.tags(old), ...kind.tags(doc), ...(old.slug !== doc.slug ? ['pages', 'posts'] : [])]));
  });

  router.delete(`/${name}/:id`, async (req, res) => {
    const _id = oid(req.params.id);
    const old = await col().findOne({ _id });
    if (!old) throw notFound('Item');
    if (old.system) throw new HttpError(409, 'This page is part of the store and cannot be deleted. You can hide its sections instead.');
    if (name === 'collections' && old.kind === 'category') {
      const n = await db.collection('products').countDocuments({ category: old.slug });
      if (n) throw new HttpError(409, `${n} products are still in this category. Move them first.`);
    }
    await col().deleteOne({ _id });
    if (kind.path && old.status === 'live') await redirect(kind.path(old), kind.gone(old));
    res.json({ ok: true });
    refreshStore(...kind.tags(old));
  });
}

// When a web address changes, keep hand-picked lists and links pointing at the right item.
async function renameLinks(name, from, to) {
  if (name === 'collections') {
    await db.collection('products').updateMany({ category: from }, { $set: { category: to } });
    await db.collection('products').updateMany({ collections: from }, { $set: { 'collections.$': to } });
    await db.collection('posts').updateMany({ collection: from }, { $set: { collection: to } });
  } else {
    await db.collection('posts').updateMany({ products: from }, { $set: { 'products.$': to } });
  }
  const path = name === 'products' ? '/product/' : '/jewellery/';
  const swap = (v, key) => {
    if (Array.isArray(v)) return v.map((x) => swap(x, key));
    if (v && typeof v === 'object' && !(v instanceof Date)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x, k)]));
    if (key === (name === 'products' ? 'products' : 'collection') && v === from) return to;
    return v === path + from ? path + to : v;
  };
  for await (const p of db.collection('pages').find()) await db.collection('pages').updateOne({ _id: p._id }, { $set: { sections: swap(p.sections) } });
}

router.put('/pages/:id/sections', async (req, res) => {
  const _id = oid(req.params.id);
  const sections = parseSections(req.body?.sections);
  const page = await db.collection('pages').findOneAndUpdate({ _id }, { $set: { sections, updatedAt: new Date() } }, { returnDocument: 'after' });
  if (!page) throw notFound();
  res.json(out(page));
  refreshStore('pages', `page:${page.key}`);
});

router.get('/settings', async (req, res) => res.json(await getSettings()));
router.put('/settings', requireOwner, async (req, res) => {
  const data = parse(Settings, req.body);
  await db.collection('settings').updateOne({ _id: 'main' }, { $set: { ...data, updatedAt: new Date() } });
  res.json(await getSettings());
  refreshStore('settings');
});

router.get('/orders', async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = String(req.query.status);
  if (req.query.q) filter.$or = ['number', 'customer.name', 'customer.phone', 'customer.city'].map((k) => ({ [k]: word(req.query.q) }));
  res.json(await list('orders', filter, { createdAt: -1 }, req));
});
router.get('/orders/:id', async (req, res) => {
  const o = await db.collection('orders').findOne({ _id: oid(req.params.id) });
  if (!o) throw notFound('Order');
  res.json(out(o));
});
router.put('/orders/:id', async (req, res) => {
  const _id = oid(req.params.id);
  const { status, tracking, adminNote, paid } = parse(OrderUpdate, req.body);
  const orders = db.collection('orders');
  const now = new Date();
  const set = { updatedAt: now };
  if (tracking) set.tracking = tracking;
  if (adminNote !== undefined) set.adminNote = adminNote;
  if (paid !== undefined) set['payment.paid'] = paid;
  if (Object.keys(set).length) await orders.updateOne({ _id }, { $set: set });
  if (status) {
    // `status: { $ne }` makes a double click harmless: the stock moves only once.
    const old = await orders.findOneAndUpdate({ _id, status: { $ne: status } }, { $set: { status }, $push: { history: { status, at: now, by: req.admin.name } } }, { returnDocument: 'before' });
    if (old) {
      const held = (s) => !['cancelled', 'returned'].includes(s);
      const change = held(old.status) && !held(status) ? 1 : !held(old.status) && held(status) ? -1 : 0;
      if (change) {
        await Promise.all(old.items.map((i) => db.collection('products').updateOne({ slug: i.slug }, [{ $set: { stock: { $max: [0, { $add: ['$stock', change * i.qty] }] } } }])));
        refreshStore('products', ...old.items.map((i) => `product:${i.slug}`));
      }
    }
  }
  const o = await orders.findOne({ _id });
  if (!o) throw notFound('Order');
  res.json(out(o));
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024, files: 1 } });
const Alt = z.string().trim().min(3, 'Describe the photo in a few words').max(200);
router.get('/media', async (req, res) => {
  const filter = req.query.q ? { $or: [{ alt: word(req.query.q) }, { name: word(req.query.q) }] } : {};
  res.json(await list('media', filter, { createdAt: -1, _id: 1 }, req));
});
router.post('/media', upload.single('file'), async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Please choose a photo.');
  const { alt } = parse(z.object({ alt: Alt }), req.body);
  const doc = await saveImage(req.file.buffer, { name: req.file.originalname, alt });
  await db.collection('media').insertOne(doc);
  res.status(201).json(out(doc));
});
router.put('/media/:id', async (req, res) => {
  const { alt } = parse(z.object({ alt: Alt }), req.body);
  const m = await db.collection('media').findOneAndUpdate({ _id: req.params.id }, { $set: { alt, updatedAt: new Date() } }, { returnDocument: 'after' });
  if (!m) throw notFound('Photo');
  res.json(out(m));
});
router.delete('/media/:id', async (req, res) => {
  const m = await db.collection('media').findOne({ _id: req.params.id });
  if (!m) throw notFound('Photo');
  const places = await usedIn(m._id);
  if (places.length) return res.status(409).json({ error: 'This photo is still used. Remove it there first.', usedIn: places });
  await deleteImage(m);
  await db.collection('media').deleteOne({ _id: m._id });
  res.json({ ok: true });
});

router.get('/subscribers', async (req, res) => {
  if (req.query.format !== 'csv') return res.json(await list('subscribers', {}, { createdAt: -1 }, req));
  const rows = await db.collection('subscribers').find({ active: true }).sort({ createdAt: -1 }).toArray();
  const safe = (s) => `"${String(s).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  res.type('text/csv').attachment('dhiva-whatsapp-numbers.csv').send(['Phone,Came from,Joined', ...rows.map((r) => [r.phone, safe(r.source), r.createdAt.toISOString().slice(0, 10)].join(','))].join('\n'));
});
router.get('/messages', async (req, res) => res.json(await list('messages', ['new', 'done'].includes(req.query.status) ? { status: req.query.status } : {}, { createdAt: -1 }, req)));
router.put('/messages/:id', async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(['new', 'done']) }), req.body);
  const m = await db.collection('messages').findOneAndUpdate({ _id: oid(req.params.id) }, { $set: { status, updatedAt: new Date() } }, { returnDocument: 'after' });
  if (!m) throw notFound('Message');
  res.json(out(m));
});

router.get('/traffic', async (req, res) => res.json(await trafficReport([7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 7)));

router.get('/stats', async (req, res) => {
  const IST = 5.5 * 3600 * 1000;
  const day = (d) => new Date(d.getTime() + IST).toISOString().slice(0, 10);
  const today = day(new Date());
  const start = new Date(new Date(`${today}T00:00:00Z`).getTime() - IST - 6 * 86400000);
  const orders = db.collection('orders');
  const [week, toPack, lowStock, newMessages, subscribers, recent, visits, online] = await Promise.all([
    orders.find({ createdAt: { $gte: start }, status: { $nin: ['cancelled', 'returned'] } }, { projection: { total: 1, createdAt: 1 } }).toArray(),
    orders.countDocuments({ status: 'placed' }),
    db.collection('products').find({ status: 'live', stock: { $lte: 5 } }).sort({ stock: 1 }).limit(12).toArray(),
    db.collection('messages').countDocuments({ status: 'new' }),
    db.collection('subscribers').countDocuments({ active: true }),
    orders.find().sort({ createdAt: -1 }).limit(6).toArray(),
    db.collection('traffic').findOne({ _id: `${dayOf(new Date())}|total|` }),
    onlineNow(),
  ]);
  const salesWeek = Array.from({ length: 7 }, (_, i) => ({ date: day(new Date(start.getTime() + i * 86400000)), total: 0, orders: 0 }));
  for (const o of week) { const d = salesWeek.find((x) => x.date === day(o.createdAt)); if (d) { d.total += o.total; d.orders += 1; } }
  res.json({ visitorsToday: visits?.people ?? 0, online, ordersToday: salesWeek[6].orders, salesToday: salesWeek[6].total, salesWeek, toPack, lowStock: lowStock.map(out), newMessages, subscribers, recentOrders: recent.map(out) });
});

router.use('/admins', requireOwner);
router.get('/admins', async (req, res) => res.json(await list('admins', {}, { _id: 1 }, req, publicAdmin)));
router.post('/admins', async (req, res) => {
  const data = parse(NewAdmin, req.body);
  const now = new Date();
  const doc = { ...data, password: await hashPassword(data.password), createdAt: now, updatedAt: now };
  await db.collection('admins').insertOne(doc);
  res.status(201).json(publicAdmin(doc));
});
router.put('/admins/:id', async (req, res) => {
  const _id = oid(req.params.id);
  const { password, ...data } = parse(EditAdmin, req.body);
  if (_id.equals(req.admin._id) && (data.role !== 'owner' || !data.active)) throw new HttpError(409, 'You cannot remove your own owner access.');
  const set = { ...data, updatedAt: new Date(), ...(password ? { password: await hashPassword(password) } : {}) };
  const a = await db.collection('admins').findOneAndUpdate({ _id }, { $set: set }, { returnDocument: 'after' });
  if (!a) throw notFound('Person');
  if (password || !data.active) await db.collection('sessions').deleteMany({ adminId: _id, _id: { $ne: req.sessionId } });
  res.json(publicAdmin(a));
});
router.delete('/admins/:id', async (req, res) => {
  const _id = oid(req.params.id);
  if (_id.equals(req.admin._id)) throw new HttpError(409, 'You cannot delete yourself.');
  await db.collection('admins').deleteOne({ _id });
  await db.collection('sessions').deleteMany({ adminId: _id });
  res.json({ ok: true });
});
