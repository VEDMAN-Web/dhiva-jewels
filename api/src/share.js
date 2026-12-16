import { createHash } from 'node:crypto';
import { access, mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { config } from './config.js';
import { db } from './db.js';
import { photoFile } from './media.js';

// The picture people see when a link is shared on WhatsApp, Instagram or Facebook: 1200 x 630, one design for every page.
// The file name holds a fingerprint of what is on the card, so a changed name or photo gets a new address and no app shows an old one.
const DESIGN = 1;
const dir = () => join(config.mediaDir, 'share');
const colours = {
  wine: ['#8e1c39', '#5a0d20', '#2c040d'], emerald: ['#1f6b53', '#0d3a2d', '#072219'], gold: ['#a8741f', '#6b420f', '#351d05'],
};
const firstImage = (sections) => { for (const { props: p } of sections) { const i = p.slides?.[0]?.image ?? p.image ?? p.items?.find((x) => x.image)?.image; if (i) return i; } };

function contents(kind, d) {
  const top = d.sections?.[0]?.props ?? {};
  const slide = top.slides?.[0];
  return {
    page: () => ({ title: slide?.title ?? top.title ?? d.name, line: slide ? top.heading : top.hook, image: firstImage(d.sections), mood: slide?.mood ?? top.mood }),
    product: () => ({ title: d.name, line: d.hook, price: `₹${d.price.toLocaleString('en-IN')}`, image: d.images[0], mood: 'wine' }),
    collection: () => ({ title: d.name, line: d.hook, image: d.image, mood: 'emerald' }),
    post: () => ({ title: d.title, line: d.hook, image: d.image, mood: 'gold' }),
  }[kind]();
}
const keyOf = (kind, d) => (kind === 'page' ? d.key : d.slug);

function plan(kind, d, settings) {
  const c = contents(kind, d);
  return { title: c.title, line: c.line ?? '', price: c.price ?? '', image: d.seo?.image ?? c.image ?? settings.seo.image, mood: colours[c.mood] ? c.mood : 'wine', store: settings.storeName };
}
const fingerprint = (p) => createHash('sha256').update(JSON.stringify([DESIGN, p])).digest('hex').slice(0, 10);

/** The address of the card, sent to the store with every page, product, collection and article. */
export const shareUrl = (kind, d, settings) => `/media/share/${kind}-${keyOf(kind, d)}-${fingerprint(plan(kind, d, settings))}.jpg`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const font = (name) => resolve(import.meta.dirname, 'fonts', `${name}.ttf`);
const write = (text, face, size, colour, width) => sharp({
  text: { text: `<span foreground="${colour}" size="${size * 1024}" font_features="lnum" line_height="${face === 'serif' ? .86 : 1.1}">${esc(text)}</span>`, font: face === 'serif' ? 'Dhiva Serif' : 'Dhiva Sans', fontfile: font(face), width, rgba: true, dpi: 72, wrap: 'word' },
}).png().toBuffer({ resolveWithObject: true });
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);
const foil = '<linearGradient id="f" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#d9a644"/><stop offset=".3" stop-color="#f9e7ae"/><stop offset=".55" stop-color="#d9a644"/><stop offset=".8" stop-color="#fff3c9"/><stop offset="1" stop-color="#c8912f"/></linearGradient>';
const arch = (w, h, fill) => `<svg width="${w}" height="${h}" viewBox="0 0 100 130" preserveAspectRatio="none"><path fill="${fill}" d="M2 130V50c0-8 5-10 7-15 2-6 8-6 11-11 3-6 9-5 12-10 5-5 12-4 18-13 6 9 13 8 18 13 3 5 9 4 12 10 3 5 9 5 11 11 2 5 7 7 7 15v80z"/></svg>`;
const gild = async ({ data, info }) => ({ info, data: await sharp(svg(info.width, info.height, `<defs>${foil}</defs><rect width="100%" height="100%" fill="url(#f)"/>`)).composite([{ input: data, blend: 'dest-in' }]).png().toBuffer() });

async function photo(image, w, h) {
  const base = sharp(await photoFile(image.id));
  const m = await base.metadata();
  const k = Math.max(w / m.width, h / m.height);
  const W = Math.ceil(m.width * k), H = Math.ceil(m.height * k);
  const [px, py] = (image.pos ?? '50% 50%').split(' ').map((v) => parseInt(v, 10) / 100);
  const cut = await base.resize(W, H).extract({ left: Math.round((W - w) * px), top: Math.round((H - h) * py), width: w, height: h }).png().toBuffer();
  return sharp(cut).composite([{ input: svg(w, h, arch(w, h, '#fff')), blend: 'dest-in' }]).png().toBuffer();
}

async function draw(p) {
  const [a, b, c] = colours[p.mood];
  const star = '<pattern id="j" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M32 4l8 12 14-2-2 14 12 4-12 4 2 14-14-2-8 12-8-12-14 2 2-14L0 32l12-4-2-14 14 2z" fill="none" stroke="#e9c673"/><circle cx="32" cy="32" r="7" fill="none" stroke="#e9c673"/></pattern>';
  const ground = svg(1200, 630, `<defs><radialGradient id="g" cx=".74" cy=".45" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>${star}${foil}</defs>
    <rect width="1200" height="630" fill="url(#g)"/><rect width="1200" height="630" fill="url(#j)" opacity=".13"/><g transform="translate(674 34)">${arch(466, 606, 'url(#f)')}</g>`);
  const logo = await gild(await write(p.store.toLowerCase(), 'serif', 76, '#ffffff', 400));
  const size = p.title.length > 34 ? 66 : p.title.length > 20 ? 80 : 100;
  const title = await gild(await write(p.title, 'serif', size, '#ffffff', 560));
  const line = p.line ? await write(p.line, 'sans', 32, '#fff3da', 540) : null;
  const price = p.price ? await write(p.price, 'sans', 44, '#ffe9b0', 400) : null;
  const gap = 32;
  const total = title.info.height + (line ? gap + line.info.height : 0) + (price ? gap + price.info.height : 0);
  let y = Math.round(190 + Math.max(0, (380 - total) / 2));
  const layers = [{ input: await photo(p.image, 446, 588), left: 684, top: 48 }, { input: logo.data, left: 70, top: 56 }];
  for (const t of [title, line, price]) if (t) { layers.push({ input: t.data, left: 70, top: y }); y += t.info.height + gap; }
  return sharp(ground).composite(layers).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

export async function serveShare(req, res) {
  const m = /^(page|product|collection|post)-([a-z0-9-]+)-([a-f0-9]{10})\.jpg$/.exec(req.params.file);
  if (!m) return res.status(404).end();
  const [, kind, key] = m;
  const [d, settings] = await Promise.all([
    db.collection({ page: 'pages', product: 'products', collection: 'collections', post: 'posts' }[kind]).findOne({ [kind === 'page' ? 'key' : 'slug']: key, status: 'live' }),
    db.collection('settings').findOne({ _id: 'main' }),
  ]);
  if (d?.sections) d.sections = d.sections.filter((s) => s.live);
  const p = d && plan(kind, d, settings);
  if (!p?.image) return res.status(404).end();
  const name = `${kind}-${key}-${fingerprint(p)}.jpg`;
  const file = join(dir(), name);
  try { await access(file); } catch {
    const picture = await draw(p);
    await mkdir(dir(), { recursive: true });
    for (const f of await readdir(dir())) if (f.startsWith(`${kind}-${key}-`) && f.length === name.length) await rm(join(dir(), f), { force: true });
    const draft = `${file}.${process.pid}.${Date.now()}`;
    await writeFile(draft, picture); await rename(draft, file);
  }
  res.set('Cache-Control', name === req.params.file ? 'public, max-age=31536000, immutable' : 'public, max-age=300').type('jpeg').sendFile(resolve(file));
}
