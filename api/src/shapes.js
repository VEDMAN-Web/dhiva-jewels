import { z } from 'zod';

const str = (max, message) => z.string({ error: 'Please fill this in' }).trim().max(max, message ?? `Keep this under ${max} letters`);
const req = (max) => str(max).min(1, 'Please fill this in');
export const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use small letters, numbers and dashes only').max(90);
const safeHref = z.string().trim().max(300).regex(/^(\/(?!\/)|https:\/\/|tel:|mailto:|#)/, 'Start with / for a page on this site, or https://');
export const path = z.string().trim().max(200).regex(/^\/[a-z0-9\-/_.]*$/i, 'Start with / and use letters, numbers and dashes');

export const Img = z.object({ id: z.string().regex(/^[a-z0-9-]+$/).max(120), alt: str(200).default(''), pos: z.string().regex(/^\d{1,3}% \d{1,3}%$/).optional() }, { error: 'Please choose a photo' });
export const Link = z.object({ label: str(40).default(''), href: z.union([safeHref, z.literal('')]).default('') });
const Seo = z.object({ title: str(120).optional(), description: str(320).optional(), image: Img.nullish(), noindex: z.boolean().optional() }).default({});
const status = z.enum(['draft', 'live']).default('draft');
const order = z.number().int().default(9999);

const needAlt = (images, ctx, at) => images.forEach((i, n) => { if (!i.alt) ctx.addIssue({ code: 'custom', path: [at, n, 'alt'], message: 'Describe this photo in a few words' }); });

export const Product = z.object({
  slug, name: req(90), sku: req(40), hook: str(60).default(''), description: str(3000).default(''),
  price: z.number({ error: 'Enter a price' }).int('Use whole rupees').min(1, 'Must be more than 0'), mrp: z.number().int().min(1).nullish(),
  category: slug, collections: z.array(slug).default([]), tone: z.enum(['gold', 'silver', 'mixed']).default('gold'),
  images: z.array(Img).max(12).default([]), stock: z.number().int().min(0, 'Cannot be less than 0').default(0), status, isNew: z.boolean().default(false),
  details: z.array(z.object({ label: req(40), value: req(200) })).max(20).default([]), material: str(120).default(''), order, seo: Seo,
}).superRefine((p, ctx) => {
  if (p.mrp && p.mrp <= p.price) ctx.addIssue({ code: 'custom', path: ['mrp'], message: 'The old price must be higher than the price' });
  if (p.status !== 'live') return;
  if (!p.images.length) ctx.addIssue({ code: 'custom', path: ['images'], message: 'Add at least one photo before going live' });
  if (!p.description) ctx.addIssue({ code: 'custom', path: ['description'], message: 'Write a description before going live' });
  needAlt(p.images, ctx, 'images');
});

export const Collection = z.object({
  slug, name: req(60), h1: req(90), hook: str(60).default(''), intro: str(600).default(''), body: str(10000).default(''), kind: z.enum(['category', 'collection']).default('collection'),
  image: Img.nullish(), status, order, seo: Seo, rule: z.object({ maxPrice: z.number().int().min(1).nullish(), tone: z.enum(['gold', 'silver', 'mixed']).nullish() }).nullish(),
});

export const Post = z.object({
  slug, title: req(110), hook: str(80).default(''), topic: z.enum(['Styling', 'Care', 'Gifting']).default('Styling'), image: Img.nullish(),
  blocks: z.array(z.object({ heading: str(120).default(''), text: req(5000), image: Img.nullish() })).max(40).default([]), tip: str(300).default(''),
  products: z.array(slug).max(12).default([]), collection: z.union([slug, z.literal('')]).default(''), status, publishedAt: z.coerce.date().nullish(), order, seo: Seo,
}).superRefine((p, ctx) => {
  if (p.status !== 'live') return;
  if (!p.image) ctx.addIssue({ code: 'custom', path: ['image'], message: 'Add a photo before going live' });
  if (!p.blocks.length) ctx.addIssue({ code: 'custom', path: ['blocks'], message: 'Write something before going live' });
});

export const Page = z.object({ key: slug, path, name: req(60), status, seo: Seo });
export const Redirect = z.object({ from: path, to: safeHref }).refine((r) => r.from !== r.to, { path: ['to'], message: 'Must be different from the old address' });
export const NewAdmin = z.object({ name: req(60), email: z.email('Enter a valid email').toLowerCase(), role: z.enum(['owner', 'editor']), active: z.boolean().default(true), password: z.string().min(10, 'Use at least 10 letters or numbers').max(200) });
export const EditAdmin = NewAdmin.partial({ password: true });

const links = z.array(Link).max(12).default([]);
export const Settings = z.object({
  storeName: req(40), tagline: str(120).default(''), whatsapp: z.string().regex(/^(\d{10,15})?$/, 'Numbers only, with country code, like 919876543210').default(''), instagram: z.union([z.url(), z.literal('')]).default(''),
  email: z.union([z.email(), z.literal('')]).default(''), address: str(300).default(''), ribbon: z.array(req(60)).max(10).default([]), nav: links,
  footer: z.array(z.object({ title: req(30), links })).max(5).default([]), footerText: str(300).default(''),
  offer: z.object({ on: z.boolean(), count: z.number().int().min(2).max(10), price: z.number().int().min(1), label: req(40) }),
  delivery: z.object({ fee: z.number().int().min(0), freeAbove: z.number().int().min(0), minDays: z.number().int().min(0).max(60), maxDays: z.number().int().min(0).max(60) }).refine((d) => d.maxDays >= d.minDays, { path: ['maxDays'], message: 'Must not be less than the first number' }),
  business: z.object({ name: str(120).default(''), officer: str(80).default(''), officerRole: str(80).default(''), officerEmail: z.union([z.email('Enter a valid email'), z.literal('')]).default(''), officerPhone: str(20).default('') }).default({ name: '', officer: '', officerRole: '', officerEmail: '', officerPhone: '' }),
  returnsDays: z.number().int().min(0).max(90), cod: z.boolean(), giftBox: z.boolean(), motion: z.boolean(), indexable: z.boolean(), seo: Seo,
});

const phone = z.string().transform((s) => s.replace(/\D/g, '').replace(/^(?:0|91)(?=\d{10}$)/, '')).pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10 digit mobile number'));
export const Items = z.array(z.object({ slug, qty: z.number().int().min(1).max(20) })).min(1, 'Your bag is empty').max(40);
export const NewOrder = z.object({
  items: Items, note: str(500).default(''), method: z.enum(['cod']),
  customer: z.object({ name: req(80), phone, house: req(200), landmark: str(120).default(''), pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a 6 digit pincode'), city: req(60), state: z.string({ error: 'Choose your state' }).trim().min(1, 'Choose your state').max(60) }),
});
export const Track = z.object({ number: z.string().trim().toUpperCase().max(20), phone });
export const Subscribe = z.object({ phone, source: str(40).default('site') });
export const Message = z.object({ orderNumber: str(20).default(''), text: req(2000), phone });
export const Visit = z.object({ path: z.string().max(200).regex(/^\/[a-z0-9\-/_.]*$/i), from: z.string().max(300).default('') });
export const OrderUpdate = z.object({
  status: z.enum(['placed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned']), tracking: z.object({ courier: str(60).default(''), url: z.union([z.url('Paste the full link'), z.literal('')]).default('') }),
  adminNote: str(2000), paid: z.boolean(),
}).partial();
