import { readFile } from 'node:fs/promises';
import { db } from '../src/db.js';
import { parseSections } from '../src/sections.js';
import { policies } from './pages.js';
import { deleteImage, saveImage } from '../src/media.js';

// Changes to the starting texts, for a store that is already live. Each runs once, after an update.
// A text is only replaced when nobody has edited it in admin since.
const titles = {
  "Dhiva | Imitation Jewellery Online from ₹199": "Dhiva | Gold and Silver Imitation Jewellery",
  "Our Story | Dhiva Imitation Jewellery": "Our Story | Dhiva",
  "Help, Orders and Returns | Dhiva": "Help and Support | Dhiva",
  "Any 3 Jewellery Pieces for ₹999 | Dhiva": "Any 3 Pieces for ₹999 | Dhiva",
  "Artificial Jewellery for Women from ₹199 | Dhiva": "Artificial Jewellery for Women | Dhiva",
  "Jewellery Styling, Care and Gift Tips | Dhiva Blog": "Jewellery Style and Care Blog | Dhiva",
  "Imitation Necklaces and Chains from ₹299 | Dhiva": "Imitation Necklaces and Chains | Dhiva",
  "Artificial Earrings from ₹199: Hoops, Studs, Pearls | Dhiva": "Artificial Earrings for Daily Wear | Dhiva",
  "Fashion Rings for Women from ₹199 | Dhiva": "Fashion Rings for Women | Dhiva",
  "Bracelets and Bangles from ₹299 | Dhiva": "Bracelets and Bangles | Dhiva",
  "Jewellery Under ₹299: Earrings, Rings, Bangles | Dhiva": "Jewellery Under ₹299 | Dhiva",
  "Daily Wear Jewellery for College Girls | Dhiva": "Jewellery for College Girls | Dhiva",
  "Jewellery Gifts for Her Under ₹500 | Dhiva": "Jewellery Gifts for Her | Dhiva"
};
const articles = {
  "how-to-layer-necklaces-without-tangling": [
    "How to Layer Necklaces Without Tangling | Dhiva",
    "Four easy steps to layer two or three necklaces without knots: length, thickness, neckline and how to take them off."
  ],
  "office-wear-jewellery-guide": [
    "Office Wear Jewellery: How Much Is Right? | Dhiva",
    "How much jewellery to wear to work: pick one standout piece, keep it quiet, match the metal and leave a spare pair at your desk."
  ],
  "earrings-for-every-neckline": [
    "Best Earrings for Every Neckline | Dhiva",
    "Which earrings suit a high neck, a deep V, a boat neck or off shoulder, and what to wear with a heavy dupatta."
  ],
  "how-to-keep-artificial-jewellery-shining": [
    "How to Keep Artificial Jewellery Shining | Dhiva",
    "Water, sweat and perfume dull imitation jewellery. Simple habits that keep your pieces bright for longer."
  ],
  "one-chain-three-outfits": [
    "One Chain, Three Outfits | Dhiva",
    "How to wear the same simple chain with a white shirt, a cotton kurta and a black dress, and make it look new each time."
  ],
  "jewellery-gift-ideas-for-her": [
    "Jewellery Gift Ideas for Her | Dhiva",
    "Not sure what she likes? Check her photos, avoid sizes, choose something small and write a note. A short guide to gifting jewellery."
  ]
};
const photos = {
  "help": [
    "hero-off-shoulder",
    "50% 30%"
  ],
  "shipping-and-returns": [
    "hero-low-light",
    "50% 20%"
  ],
  "jewellery-care": [
    "twist-bangle-1",
    null
  ],
  "offer": [
    "hero-sunglasses",
    "50% 20%"
  ],
  "jewellery": [
    "hero-flower-earring",
    "70% 20%"
  ],
  "blog": [
    "blog-layered",
    null
  ]
};

// Photos that were too small at first, replaced by sharp ones. A new name is needed because browsers keep photos for a year.
const sharp = ["bar-bracelet-1", "bar-bracelet-2", "beaded-bangle-1", "beaded-bangle-2", "blog-layered", "coin-layers-1", "coin-layers-2", "college-look", "date-night-look", "double-tennis-1", "double-tennis-2", "five-coin-necklace-1", "five-coin-necklace-2", "four-ring-stack-1", "four-ring-stack-2", "heart-charm-1", "heart-charm-2", "hero-curly-updo", "hero-flower-earring", "hero-low-light", "hero-off-shoulder", "hero-sunglasses", "hero-wine-lehenga", "link-bracelet-1", "link-bracelet-2", "little-hearts-1", "little-hearts-2", "marble-bar-layers-1", "marble-bar-layers-2", "moon-layers-1", "moon-layers-2", "office-look", "paper-link-chain-1", "paper-link-chain-2", "patterned-bangle-1", "patterned-bangle-2", "pearl-drop-hoops-1", "pearl-drop-hoops-2", "pearl-studs-1", "pearl-studs-2", "petal-pearls-1", "petal-pearls-2", "silver-look", "slim-huggies-1", "slim-huggies-2", "sparkle-bracelet-1", "sparkle-bracelet-2", "story-portrait", "story-sari", "tennis-bracelet-1", "tennis-bracelet-2", "three-band-set-1", "three-band-set-2", "twist-bangle-1", "twist-bangle-2", "wedding-guest-look"];

const blockPhotos = {"how-to-layer-necklaces-without-tangling": ["moon-layers-2-hd", "paper-link-chain-2-hd", "five-coin-necklace-2-hd", "coin-layers-2-hd"], "office-wear-jewellery-guide": ["slim-huggies-2-hd", "bar-bracelet-2-hd", "pearl-studs-2-hd", "four-ring-stack-2-hd"], "earrings-for-every-neckline": ["hero-flower-earring-hd", "pearl-drop-hoops-2-hd", "hero-off-shoulder-hd", "wedding-guest-look-hd"], "how-to-keep-artificial-jewellery-shining": ["heart-charm-2-hd", "beaded-bangle-2-hd", "patterned-bangle-2-hd", "three-band-set-2-hd"], "one-chain-three-outfits": ["college-look-hd", "story-portrait-hd", "date-night-look-hd"], "jewellery-gift-ideas-for-her": ["silver-look-hd", "little-hearts-2-hd", "pearl-studs-1-hd", "heart-charm-1-hd"]};

const swap = (v, map) => (Array.isArray(v) ? v.map((x) => swap(x, map)) : v && typeof v === 'object' && v.constructor === Object
  ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'id' && map.has(x) ? map.get(x) : swap(x, map)])) : v);

const updates = {
  '2026-12-17-titles-and-share-photos': async () => {
    for (const name of ['pages', 'collections']) for (const [old, title] of Object.entries(titles)) await db.collection(name).updateMany({ 'seo.title': old }, { $set: { 'seo.title': title } });
    for (const [slug, [title, description]] of Object.entries(articles)) await db.collection('posts').updateOne({ slug, 'seo.title': { $exists: false } }, { $set: { 'seo.title': title, 'seo.description': description } });
    for (const [key, [id, pos]] of Object.entries(photos)) {
      const m = await db.collection('media').findOne({ _id: id });
      if (m) await db.collection('pages').updateOne({ key, 'seo.image': null }, { $set: { 'seo.image': { id, alt: m.alt, ...(pos ? { pos } : {}) } } });
    }
  },
  '2026-12-17-sharp-photos': async () => {
    const media = db.collection('media');
    const map = new Map();
    for (const id of sharp) {
      const old = await media.findOne({ _id: id });
      if (!old) continue;
      const next = `${id}-hd`;
      await media.replaceOne({ _id: next }, await saveImage(await readFile(new URL(`./images/${next}.jpg`, import.meta.url)), { id: next, name: `${next}.jpg`, alt: old.alt }), { upsert: true });
      map.set(id, next);
    }
    for (const name of ['products', 'collections', 'posts', 'pages', 'settings']) for (const d of await db.collection(name).find().toArray()) {
      const { _id, ...rest } = d;
      await db.collection(name).replaceOne({ _id }, swap(rest, map));
    }
    for (const id of map.keys()) { const old = await media.findOne({ _id: id }); await media.deleteOne({ _id: id }); await deleteImage(old); }
  },
  '2026-12-17-blog-photos-and-policies': async () => {
    const now = new Date();
    for (const [slug, photos] of Object.entries(blockPhotos)) {
      const post = await db.collection('posts').findOne({ slug });
      if (!post || post.blocks.some((b) => b.image)) continue;
      const blocks = await Promise.all(post.blocks.map(async (b, i) => {
        const m = photos[i] && (await db.collection('media').findOne({ _id: photos[i] }));
        return m ? { ...b, image: { id: m._id, alt: m.alt } } : b;
      }));
      await db.collection('posts').updateOne({ slug }, { $set: { blocks } });
    }
    for (const p of policies((type, props = {}) => ({ type, live: true, props }))) {
      if (await db.collection('pages').findOne({ $or: [{ key: p.key }, { path: p.path }] })) continue;
      const sections = parseSections(p.sections.map((x, n) => ({ id: `${x.type}-${n}`, ...x })));
      await db.collection('pages').insertOne({ status: 'live', system: true, ...p, sections, createdAt: now, updatedAt: now });
    }
    await db.collection('settings').updateOne({ _id: 'main', business: { $exists: false } }, { $set: { business: { name: '', officer: '', officerRole: '', officerEmail: '', officerPhone: '' } } });
  },
  '2026-12-17-hero-opens-with-nazar': async () => {
    const home = await db.collection('pages').findOne({ path: '/' });
    const slides = home?.sections.find((x) => x.type === 'hero')?.props.slides ?? [];
    const at = slides.findIndex((x) => x.title === 'Nazar hategi nahi');
    if (at < 1) return;
    slides.unshift(...slides.splice(at, 1));
    await db.collection('pages').updateOne({ _id: home._id }, { $set: { sections: home.sections, updatedAt: new Date() } });
  },
  '2026-12-18-thoda-gold-slide-last': async () => {
    const home = await db.collection('pages').findOne({ path: '/' });
    const slides = home?.sections.find((x) => x.type === 'hero')?.props.slides ?? [];
    const at = slides.findIndex((x) => x.title === 'Thoda gold. Har roz.');
    if (at < 0 || at === slides.length - 1) return;
    slides.push(...slides.splice(at, 1));
    await db.collection('pages').updateOne({ _id: home._id }, { $set: { sections: home.sections, updatedAt: new Date() } });
  },
};

export async function update() {
  for (const [name, run] of Object.entries(updates)) {
    if (await db.collection('updates').findOne({ _id: name })) continue;
    await run();
    await db.collection('updates').insertOne({ _id: name, at: new Date() });
    console.log(`Updated: ${name}`);
  }
}
