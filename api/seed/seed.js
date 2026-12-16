import { readFile } from 'node:fs/promises';
import { config } from '../src/config.js';
import { connect, db, disconnect } from '../src/db.js';
import { saveImage } from '../src/media.js';
import { hashPassword } from '../src/auth.js';
import { Collection, Post, Product, Settings } from '../src/shapes.js';
import { parseSections } from '../src/sections.js';
import { build, collections, settings } from './pages.js';

export async function seed({ reset = false, email, password } = {}) {
  if (reset && config.prod) throw new Error('Reset is not allowed on the live server.');
  if (reset) await db.dropDatabase();
  if (reset) { await disconnect(); await connect(); }
  if (await db.collection('settings').findOne({ _id: 'main' })) { console.log('Already has content. Nothing changed.'); return; }

  const data = JSON.parse(await readFile(new URL('./data.json', import.meta.url)));
  const media = [];
  for (const [id, alt] of Object.entries(data.alts)) media.push(await saveImage(await readFile(new URL(`./images/${id}.jpg`, import.meta.url)), { id, name: `${id}.jpg`, alt }));
  await db.collection('media').insertMany(media);

  const img = (id, pos) => { if (!data.alts[id]) throw new Error(`No photo called ${id}`); return { id, alt: data.alts[id], ...(pos ? { pos } : {}) }; };
  const now = new Date();
  const stamp = (d, order) => ({ ...d, order, createdAt: now, updatedAt: now });
  await db.collection('products').insertMany(data.products.map((p, i) => stamp(Product.parse({ ...p, images: p.images.map((i) => img(i)), status: 'live' }), i)));
  await db.collection('collections').insertMany(collections(img, data.slug).map((c, i) => stamp(Collection.parse(c), i)));
  await db.collection('posts').insertMany(data.posts.map(({ pos, image, ...p }, i) => stamp(Post.parse({ ...p, image: img(image, pos), status: 'live', publishedAt: new Date(now.getTime() - i * 1000) }), i)));
  await db.collection('pages').insertMany(build(img, data.slug).map((p) => ({ ...p, sections: parseSections(p.sections), createdAt: now, updatedAt: now })));
  await db.collection('settings').insertOne({ _id: 'main', ...Settings.parse(settings), updatedAt: now });
  if (email && password) await db.collection('admins').insertOne({ name: 'Owner', email: email.toLowerCase(), role: 'owner', active: true, password: await hashPassword(password), createdAt: now, updatedAt: now });
  console.log(`Added ${data.products.length} products, ${media.length} photos, ${data.posts.length} articles.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || (password ?? '').length < 10) { console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (10 or more letters) first.'); process.exit(1); }
  await connect();
  await seed({ reset: process.argv.includes('--reset'), email, password });
  await disconnect();
}
