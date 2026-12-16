import { db } from '../src/db.js';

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

const updates = {
  '2026-12-17-titles-and-share-photos': async () => {
    for (const name of ['pages', 'collections']) for (const [old, title] of Object.entries(titles)) await db.collection(name).updateMany({ 'seo.title': old }, { $set: { 'seo.title': title } });
    for (const [slug, [title, description]] of Object.entries(articles)) await db.collection('posts').updateOne({ slug, 'seo.title': { $exists: false } }, { $set: { 'seo.title': title, 'seo.description': description } });
    for (const [key, [id, pos]] of Object.entries(photos)) {
      const m = await db.collection('media').findOne({ _id: id });
      if (m) await db.collection('pages').updateOne({ key, 'seo.image': null }, { $set: { 'seo.image': { id, alt: m.alt, ...(pos ? { pos } : {}) } } });
    }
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
