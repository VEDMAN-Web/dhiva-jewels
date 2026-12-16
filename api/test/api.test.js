import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DB_NAME = `dhiva_test_${process.pid}`;
process.env.MEDIA_DIR = await mkdtemp(join(tmpdir(), 'dhiva-media-'));
process.env.STORE_URL = 'http://127.0.0.1:9';
const database = await import('../src/db.js');
const { connect, disconnect } = database;
const { app } = await import('../src/app.js');
const { seed } = await import('../seed/seed.js');
const { totals } = await import('../src/offer.js');

let base, server, token;
const call = async (method, path, body, auth = token) => {
  const form = body instanceof FormData;
  const r = await fetch(base + path, { method, headers: { ...(body && !form ? { 'content-type': 'application/json' } : {}), ...(auth ? { authorization: `Bearer ${auth}` } : {}) }, body: form ? body : body && JSON.stringify(body) });
  const type = r.headers.get('content-type') ?? '';
  return { status: r.status, headers: r.headers, body: type.includes('json') ? await r.json() : await r.text() };
};
const customer = { name: 'Asha', phone: '+91 98765 43210', house: '12 MG Road', pincode: '395009', city: 'Surat', state: 'Gujarat' };
const order = (items, extra = {}) => call('POST', '/orders', { items, customer, method: 'cod', ...extra }, null);
const stockOf = async (slug) => (await database.db.collection('products').findOne({ slug })).stock;

before(async () => {
  await connect();
  await seed({ email: 'owner@example.com', password: 'a-long-password' });
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
  token = (await call('POST', '/admin/login', { email: 'OWNER@example.com', password: 'a-long-password' }, null)).body.token;
});
after(async () => { await database.db.dropDatabase(); server.closeAllConnections(); server.close(); await disconnect(); await rm(process.env.MEDIA_DIR, { recursive: true, force: true }); });

test('offer maths always favours the shopper', () => {
  const s = { offer: { on: true, count: 3, price: 999 }, delivery: { fee: 50, freeAbove: 900 } };
  const l = (price, qty = 1) => ({ price, qty });
  assert.deepEqual(totals([l(449), l(299), l(499)], s), { count: 3, subtotal: 1247, discount: 248, delivery: 0, total: 999, toNext: 0 });
  assert.equal(totals([l(199, 3)], s).total, 597 + 50, 'three cheap pieces never cost more than their sum');
  assert.equal(totals([l(199), l(549, 3)], s).total, 999 + 199, 'the dearest three are grouped');
  assert.equal(totals([l(449, 6)], s).total, 1998);
  assert.equal(totals([l(449)], s).toNext, 2);
  assert.equal(totals([l(449, 3)], { ...s, offer: { ...s.offer, on: false } }).total, 1347);
});

test('public pages show live content only', async () => {
  const home = await call('GET', '/pages/home', null, null);
  assert.equal(home.body.sections[0].type, 'hero');
  const cheap = await call('GET', '/products?collection=under-299', null, null);
  assert.ok(cheap.body.length >= 6 && cheap.body.every((p) => p.price <= 299));
  assert.equal((await call('GET', '/products?q=(', null, null)).status, 200);
  for (const c of (await call('GET', '/collections', null, null)).body) assert.ok(c.count >= 6, `${c.slug} has only ${c.count} pieces`);
});

test('admin needs a valid sign-in, and wrong passwords are limited', async () => {
  assert.equal((await call('GET', '/admin/products', null, null)).status, 401);
  assert.equal((await call('GET', '/admin/products', null, 'f'.repeat(64))).status, 401);
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/admin/login', { email: 'x@example.com', password: 'no' }, null)).status, 401);
  assert.equal((await call('POST', '/admin/login', { email: 'x@example.com', password: 'no' }, null)).status, 429);
  assert.ok(!JSON.stringify((await call('GET', '/admin/admins')).body).includes('password'));
});

test('sections move, hide and stay moved', async () => {
  const page = (await call('GET', '/admin/pages?limit=50')).body.items.find((p) => p.key === 'home');
  const moved = [...page.sections];
  [moved[2], moved[3]] = [moved[3], moved[2]];
  moved[4] = { ...moved[4], live: false };
  assert.equal((await call('PUT', `/admin/pages/${page.id}/sections`, { sections: moved })).status, 200);
  const types = (await call('GET', '/pages/home', null, null)).body.sections.map((s) => s.type);
  assert.deepEqual(types.slice(0, 5), ['hero', 'ribbon', 'productRow', 'arches', 'productRow']);
  assert.ok(!types.includes('vibes'));
  const bad = await call('PUT', `/admin/pages/${page.id}/sections`, { sections: [{ id: 'a', type: 'story', live: true, props: { title: '' } }] });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.fields['sections.0.props.title']);
  assert.equal((await call('DELETE', `/admin/pages/${page.id}`)).status, 409);
  const link = await call('PUT', `/admin/pages/${page.id}/sections`, { sections: [{ id: 'a', type: 'callout', live: true, props: { title: 'x', button: { label: 'x', href: 'javascript:alert(1)' } } }] });
  assert.equal(link.status, 400, 'unsafe links are refused');
});

test('every section type has a usable form', async () => {
  const types = (await call('GET', '/admin/section-types')).body;
  for (const t of types) { assert.ok(t.name && t.help); for (const f of t.fields) assert.ok(f.key && f.label && f.kind); }
});

test('orders: server price, stock, double click and cancel', async () => {
  const before = await stockOf('five-coin-necklace');
  const o = await order([{ slug: 'five-coin-necklace', qty: 1, price: 1 }, { slug: 'pearl-drop-hoops', qty: 1 }, { slug: 'tennis-bracelet', qty: 1 }]);
  assert.equal(o.status, 201);
  assert.equal(o.body.total, 999);
  assert.equal(await stockOf('five-coin-necklace'), before - 1);
  const found = await call('POST', '/orders/track', { number: o.body.number.toLowerCase(), phone: '9876543210' }, null);
  assert.equal(found.body.status, 'placed');
  assert.ok(!('adminNote' in found.body));
  assert.equal((await call('POST', '/orders/track', { number: o.body.number, phone: '9876543211' }, null)).status, 404);
  for (const _ of [1, 2]) assert.equal((await call('PUT', `/admin/orders/${found.body.id}`, { status: 'cancelled' })).status, 200);
  assert.equal(await stockOf('five-coin-necklace'), before, 'stock returns once');
});

test('two shoppers cannot buy the last piece', async () => {
  await database.db.collection('products').updateOne({ slug: 'knot-bangle' }, { $set: { stock: 1 } });
  const r = await Promise.all([order([{ slug: 'knot-bangle', qty: 1 }, { slug: 'pearl-studs', qty: 1 }]), order([{ slug: 'knot-bangle', qty: 1 }, { slug: 'pearl-studs', qty: 1 }])]);
  assert.deepEqual(r.map((x) => x.status).sort(), [201, 409]);
  assert.equal(await stockOf('knot-bangle'), 0);
  assert.equal(await stockOf('pearl-studs'), 24, 'the failed order gave its other piece back');
});

test('bad orders explain what to fix', async () => {
  const r = await order([{ slug: 'pearl-studs', qty: 1 }], { customer: { ...customer, phone: '123', pincode: '0' } });
  assert.equal(r.status, 400);
  assert.ok(r.body.fields['customer.phone'] && r.body.fields['customer.pincode']);
  assert.equal((await order([{ slug: 'nope', qty: 1 }])).status, 409);
});

test('changing a product address keeps every link working', async () => {
  const p = (await call('GET', '/admin/products?q=huggies')).body.items[0];
  const same = await call('PUT', `/admin/products/${p.id}`, { ...p, slug: 'pearl-studs' });
  assert.equal(same.status, 409);
  assert.equal((await call('PUT', `/admin/products/${p.id}`, { ...p, slug: 'tiny-huggies' })).status, 200);
  const r = (await call('GET', '/redirects', null, null)).body;
  assert.ok(r.some((x) => x.from === '/product/slim-huggies' && x.to === '/product/tiny-huggies'));
  assert.ok((await database.db.collection('posts').findOne({ slug: 'office-wear-jewellery-guide' })).products.includes('tiny-huggies'));
  await call('PUT', `/admin/products/${p.id}`, p);
  assert.equal((await call('GET', '/redirects', null, null)).body.filter((x) => x.from === '/product/slim-huggies').length, 0, 'no loop after changing back');
});

test('live products need a photo with words', async () => {
  const draft = { name: 'Test ring', slug: 'test-ring', sku: 'T-1', price: 100, category: 'rings', status: 'draft' };
  assert.equal((await call('POST', '/admin/products', draft)).status, 201);
  const r = await call('POST', '/admin/products', { ...draft, slug: 'test-ring-2', sku: 'T-2', status: 'live' });
  assert.ok(r.body.fields.images && r.body.fields.description);
  assert.equal((await call('GET', '/products/test-ring', null, null)).status, 404);
});

test('photos: upload, sizes, in-use protection', async () => {
  const form = new FormData();
  form.append('file', new Blob([await readFile(new URL('../seed/images/hero-curly-updo-hd.jpg', import.meta.url))]), 'My Photo (1).JPG');
  form.append('alt', 'Curly updo');
  const m = await call('POST', '/admin/media', form);
  assert.equal(m.status, 201);
  const pic = await fetch(`${base}/media/${m.body.id}-1440.webp`);
  assert.equal(pic.headers.get('content-type'), 'image/webp');
  assert.equal((await fetch(`${base}/media/..%2f..%2fpackage.json`)).status, 404);
  assert.equal((await call('DELETE', `/admin/media/${m.body.id}`)).status, 200);
  const used = await call('DELETE', '/admin/media/hero-curly-updo-hd');
  assert.equal(used.status, 409);
  assert.ok(used.body.usedIn.length);
  const fake = new FormData();
  fake.append('file', new Blob(['<svg onload=alert(1)>']), 'x.jpg'); fake.append('alt', 'fake photo');
  assert.equal((await call('POST', '/admin/media', fake)).status, 400);
});

test('settings are for the owner only', async () => {
  const s = (await call('GET', '/admin/settings')).body;
  assert.equal((await call('POST', '/admin/admins', { name: 'Ed', email: 'ed@example.com', role: 'editor', password: 'another-long-one' })).status, 201);
  const ed = (await call('POST', '/admin/login', { email: 'ed@example.com', password: 'another-long-one' }, null)).body.token;
  assert.equal((await call('PUT', '/admin/settings', s, ed)).status, 403);
  assert.equal((await call('GET', '/admin/products', null, ed)).status, 200);
  assert.equal((await call('GET', '/admin/admins', null, ed)).status, 403);
  assert.equal((await call('PUT', '/admin/settings', { ...s, offer: { ...s.offer, price: 899 } })).status, 200);
  const q = await call('POST', '/quote', { items: [{ slug: 'coin-layers', qty: 3 }] }, null);
  assert.equal(q.body.total, 899);
});

test('sign-ups and messages', async () => {
  for (const _ of [1, 2]) assert.equal((await call('POST', '/subscribe', { phone: '09876543210' }, null)).status, 200);
  assert.equal((await call('GET', '/admin/subscribers')).body.total, 1);
  assert.match((await call('GET', '/admin/subscribers?format=csv')).body, /9876543210/);
  assert.equal((await call('POST', '/messages', { text: 'Hi', phone: '9876543210' }, null)).status, 200);
  const stats = (await call('GET', '/admin/stats')).body;
  assert.equal(stats.newMessages, 1);
  assert.equal(stats.salesWeek.length, 7);
});

test('the owner link sets a password once', async () => {
  const { inviteOwner } = await import('../src/auth.js');
  const code = await inviteOwner('boss@example.com');
  assert.equal((await call('POST', '/admin/welcome', { code, password: 'short' }, null)).status, 400);
  const first = await call('POST', '/admin/welcome', { code, password: 'a-brand-new-one' }, null);
  assert.equal(first.status, 200);
  assert.equal((await call('GET', '/admin/me', undefined, first.body.token)).body.role, 'owner');
  assert.equal((await call('POST', '/admin/welcome', { code, password: 'somebody-elses' }, null)).status, 400, 'works only once');
  assert.equal((await call('POST', '/admin/login', { email: 'boss@example.com', password: 'a-brand-new-one' }, null)).status, 200);
  assert.ok(!JSON.stringify((await call('GET', '/admin/admins')).body).includes('invite'));
});

test('link preview cards follow the product', async () => {
  const before = (await call('GET', '/products/coin-layers')).body.share;
  const card = await call('GET', before);
  assert.equal(card.status, 200);
  assert.match(card.headers.get('cache-control'), /immutable/);
  await database.db.collection('products').updateOne({ slug: 'coin-layers' }, { $set: { price: 501 } });
  const after = (await call('GET', '/products/coin-layers')).body.share;
  assert.notEqual(after, before, 'a new price gets a new address');
  assert.equal((await call('GET', before)).status, 200, 'an old address still shows a picture');
  assert.equal((await call('GET', '/media/share/product-nope-0123456789.jpg')).status, 404);
  assert.equal((await call('GET', '/media/share/..%2f..%2fetc%2fpasswd')).status, 404);
});

test('visitors are counted once a day, robots are not', async () => {
  const visit = (path, from, agent) => fetch(`${base}/visit`, { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': agent }, body: JSON.stringify({ path, from }) });
  const phone = 'Mozilla/5.0 (Linux; Android 15) Mobile';
  await visit('/', 'https://l.instagram.com/x', phone);
  await visit('/jewellery', '', phone);
  await visit('/', '', phone);
  await visit('/', 'https://www.google.co.in/', 'Mozilla/5.0 (Windows NT 10.0)');
  await visit('/', '', 'Googlebot/2.1');
  assert.equal((await visit('javascript:1', '', phone)).status, 204);
  const { body: t } = await call('GET', '/admin/traffic?days=7');
  assert.deepEqual([t.people, t.views, t.online], [2, 4, 2]);
  assert.deepEqual(t.sources.map((s) => s.name).sort(), ['Google', 'Instagram']);
  assert.deepEqual(t.pages.map((p) => [p.name, p.people, p.views]), [['/', 2, 3], ['/jewellery', 1, 1]]);
  assert.equal((await call('GET', '/admin/traffic', undefined, null)).status, 401);
  assert.equal((await call('GET', '/admin/stats')).body.visitorsToday, 2);
});
