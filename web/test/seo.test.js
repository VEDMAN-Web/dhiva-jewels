// Opens every page a visitor can reach and checks what Google needs. Run: SITE=http://localhost:3000 npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';

const SITE = (process.env.SITE ?? 'http://localhost:3000').replace(/\/$/, '');
const hidden = ['/bag', '/checkout', '/thank-you', '/track', '/saved', '/search'];
const text = (s = '') => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
const attr = (tag, name) => text(tag?.match(new RegExp(`${name}="([^"]*)"`))?.[1]);

async function read(path) {
  const res = await fetch(SITE + path, { redirect: 'manual' });
  const html = await res.text();
  const meta = (n) => attr(html.match(new RegExp(`<meta (?:name|property)="${n}"[^>]*>`))?.[0], 'content');
  return {
    path, status: res.status, html, title: text(html.match(/<title>([^<]*)/)?.[1]), description: meta('description'), robots: meta('robots'), ogImage: meta('og:image'), ogTitle: meta('og:title'), ogText: meta('og:description'), ogUrl: meta('og:url'), twitter: meta('twitter:card'),
    canonical: attr(html.match(/<link rel="canonical"[^>]*>/)?.[0], 'href'), h1: [...html.matchAll(/<h1[\s>]/g)].length,
    data: [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap((m) => JSON.parse(m[1])),
    links: [...html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)].map((m) => m[1]), images: [...html.matchAll(/<img [^>]*>/g)].map((m) => m[0]),
  };
}

const pages = new Map();
const queue = ['/'];
while (queue.length) {
  const path = queue.shift();
  if (pages.has(path)) continue;
  pages.set(path, await read(path));
  queue.push(...pages.get(path).links.filter((l) => !pages.has(l)));
}
const open = [...pages.values()].filter((p) => !hidden.includes(p.path));
const each = (name, check, list = open) => test(name, () => {
  const bad = list.flatMap((p) => { try { check(p); return []; } catch (e) { return [`${p.path}: ${e.message.split('\n')[0]}`]; } });
  assert.deepEqual(bad, []);
});

test('the crawl found the whole shop', () => assert.ok(open.length >= 55, `only ${open.length} pages`));
each('every link works', (p) => assert.equal(p.status, 200), [...pages.values()]);
each('one main heading', (p) => assert.equal(p.h1, 1), [...pages.values()]);
each('title is present, fits and names the store', (p) => assert.ok(p.title?.length >= 12 && p.title.length <= 62 && /^Dhiva \| | \| Dhiva$/.test(p.title), `${p.title?.length} letters: ${p.title}`), [...pages.values()]);
each('description is present and fits', (p) => assert.ok(p.description?.length >= 50 && p.description.length <= 165, `${p.description?.length} letters: ${p.description}`));
each('canonical points to itself', (p) => assert.ok(p.canonical?.endsWith(p.path === '/' ? '' : p.path) && /^https?:/.test(p.canonical), p.canonical));
each('link preview has a title, text, address and picture', (p) => {
  assert.ok(p.ogTitle && p.ogText && p.ogUrl && p.twitter === 'summary_large_image', 'something is missing');
  assert.match(p.ogImage ?? '', /^https?:.*\/media\/share\/[a-z0-9-]+\.jpg$/);
}, [...pages.values()]);
test('every preview picture opens, is 1200 x 630 and light enough for WhatsApp', async () => {
  const bad = [];
  for (const url of new Set([...pages.values()].map((p) => p.ogImage))) {
    const res = await fetch(SITE + new URL(url).pathname);
    const b = Buffer.from(await res.arrayBuffer());
    let i = 2; while (i < b.length && !(b[i] === 0xff && [0xc0, 0xc2].includes(b[i + 1]))) i += 2 + b.readUInt16BE(i + 2);
    const size = res.ok && `${b.readUInt16BE(i + 7)}x${b.readUInt16BE(i + 5)}`;
    if (res.headers.get('content-type') !== 'image/jpeg' || size !== '1200x630' || b.length > 300_000) bad.push(`${url} ${res.status} ${size} ${b.length}`);
  }
  assert.deepEqual(bad, []);
});
each('every photo says what it is, or is marked as decoration', (p) => assert.ok(p.images.every((i) => / alt=/.test(i)), 'photo without alt'));
test('no two pages share a title or description', () => {
  for (const k of ['title', 'description']) { const seen = new Map(); for (const p of open) { assert.ok(!seen.has(p[k]), `${p.path} and ${seen.get(p[k])}: ${p[k]}`); seen.set(p[k], p.path); } }
});
const type = (p, t) => p.data.filter((d) => [d['@type']].flat().includes(t));
each('products tell Google price, stock, delivery and returns', (p) => {
  const [d] = type(p, 'Product');
  assert.ok(d?.name && d.image?.length && d.sku && d.brand, 'missing basics');
  assert.equal(d.offers.priceCurrency, 'INR'); assert.match(d.offers.availability, /schema\.org\/(InStock|OutOfStock)$/);
  assert.ok(p.html.includes(`₹${Number(d.offers.price).toLocaleString('en-IN')}`), 'price differs from the page'); assert.ok(d.offers.shippingDetails);
}, open.filter((p) => p.path.startsWith('/product/')));
each('collections list their products', (p) => assert.ok(type(p, 'CollectionPage')[0]?.mainEntity?.itemListElement?.length || type(p, 'ItemList').length), open.filter((p) => /^\/jewellery(\/|$)/.test(p.path)));
each('articles are marked as articles', (p) => assert.ok(type(p, 'BlogPosting')[0]?.headline), open.filter((p) => p.path.startsWith('/blog/')));
each('breadcrumbs on inner pages', (p) => assert.ok(type(p, 'BreadcrumbList').length), open.filter((p) => p.path !== '/'));
each('shopping pages stay out of Google', (p) => assert.match(p.robots ?? '', /noindex/), [...pages.values()].filter((p) => hidden.includes(p.path)));

test('a missing page answers 404', async () => assert.equal((await read('/product/not-a-real-one')).status, 404));
test('sitemap matches the pages that may be in Google', async () => {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  const inMap = [...xml.matchAll(/<url>\s*<loc>https?:\/\/[^/<]+([^<]*)/g)].map((m) => m[1] || '/').sort();
  const visible = open.filter((p) => !/noindex/.test(p.robots ?? '')).map((p) => p.path).sort();
  assert.deepEqual(inMap, visible);
});
test('Google product list is complete', async () => {
  const xml = await (await fetch(`${SITE}/feeds/google.xml`)).text();
  assert.equal([...xml.matchAll(/<item>/g)].length, open.filter((p) => p.path.startsWith('/product/')).length);
});
