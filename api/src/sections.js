import { z } from 'zod';
import { Img, Link, slug } from './shapes.js';
import { HttpError } from './http.js';

const title = { key: 'title', label: 'Heading', kind: 'text', required: true, max: 80 };
const text = { key: 'text', label: 'Line under the heading', kind: 'text', max: 200 };
const image = { key: 'image', label: 'Photo', kind: 'image', required: true };
const button = { key: 'button', label: 'Button', kind: 'link', help: 'Words on the button and where it goes, for example /jewellery/earrings' };
const look = { key: 'look', label: 'Background', kind: 'select', options: [{ value: 'light', label: 'Light' }, { value: 'emerald', label: 'Emerald green' }] };
const mood = { key: 'mood', label: 'Background colour', kind: 'select', options: [{ value: 'wine', label: 'Wine red' }, { value: 'emerald', label: 'Emerald green' }, { value: 'gold', label: 'Gold brown' }] };

export const sectionTypes = [
  { type: 'hero', name: 'Big slideshow', help: 'The first thing people see. Each slide has a photo, a hook and a button.', fields: [
    { key: 'slides', label: 'Slides', kind: 'list', required: true, max: 8, fields: [image, { ...title, label: 'Hook', max: 40 }, { key: 'text', label: 'Short text', kind: 'longtext', max: 170 }, button, mood] },
    { key: 'heading', label: 'What we sell, in plain words', kind: 'text', max: 70, help: 'A small line above the hook. Google reads this first, so say what you sell.' },
    { key: 'seconds', label: 'Seconds per slide', kind: 'number', max: 20 },
    { key: 'badge', label: 'Glass bubble, big text', kind: 'text', max: 8, help: 'For example ₹199. Leave empty to hide the bubble.' },
    { key: 'badgeTop', label: 'Glass bubble, top word', kind: 'text', max: 12 },
    { key: 'badgeBottom', label: 'Glass bubble, bottom word', kind: 'text', max: 12 },
    { key: 'products', label: 'Small product tiles', kind: 'products', max: 4 } ] },
  { type: 'ribbon', name: 'Moving gold ribbon', help: 'Shows the ribbon texts from Settings.', fields: [] },
  { type: 'arches', name: 'Category windows', help: 'Small arched photos that link to collections.', fields: [title, text, { key: 'items', label: 'Windows', kind: 'list', required: true, max: 8, fields: [image, { key: 'label', label: 'Name', kind: 'text', required: true, max: 20 }, { key: 'href', label: 'Goes to', kind: 'text', required: true, max: 200 }] }] },
  { type: 'productRow', name: 'Row of products', help: 'New pieces, one collection, or pieces you pick by hand.', fields: [title, text,
    { key: 'source', label: 'Which products', kind: 'select', options: [{ value: 'new', label: 'Marked as new' }, { value: 'collection', label: 'From one collection' }, { value: 'picked', label: 'I will pick them' }] },
    { key: 'collection', label: 'Collection', kind: 'collection' }, { key: 'products', label: 'Products', kind: 'products', max: 20 },
    { key: 'limit', label: 'How many to show', kind: 'number', max: 20 }, look, button] },
  { type: 'vibes', name: 'Shop by mood tiles', help: 'Coloured glass tiles with a model photo.', fields: [title, text, { key: 'items', label: 'Tiles', kind: 'list', required: true, max: 8, fields: [image, { ...title, label: 'Name', max: 24 }, { ...text, label: 'Small text', max: 40 }, { key: 'href', label: 'Goes to', kind: 'text', required: true, max: 200 }, { key: 'color', label: 'Tile colour', kind: 'color' }] }] },
  { type: 'spotlight', name: 'Silver spotlight', help: 'One photo, a short text and up to 4 products.', fields: [title, { ...text, kind: 'longtext' }, image, button, { key: 'products', label: 'Products', kind: 'products', max: 4 }] },
  { type: 'boxBuilder', name: 'Fill your box', help: 'Shoppers pick pieces for the offer set in Settings. Hidden when the offer is off.', fields: [title, text, { key: 'products', label: 'Pieces to choose from', kind: 'products', required: true, max: 24 }, { key: 'size', label: 'Size', kind: 'select', options: [{ value: 'small', label: 'Small, for the home page' }, { value: 'large', label: 'Large, for its own page' }] }] },
  { type: 'blogRow', name: 'Blog articles', help: 'The newest articles.', fields: [title, text, { key: 'limit', label: 'How many to show', kind: 'number', max: 12 }, button] },
  { type: 'trustBar', name: 'Promise icons', help: 'Small icons such as cash on delivery. Only promise what you really do.', fields: [{ key: 'items', label: 'Promises', kind: 'list', required: true, max: 6, fields: [{ key: 'icon', label: 'Icon', kind: 'select', options: [{ value: 'cash', label: 'Money' }, { value: 'return', label: 'Return arrow' }, { value: 'box', label: 'Gift box' }, { value: 'chat', label: 'Chat' }, { value: 'truck', label: 'Delivery' }, { value: 'heart', label: 'Heart' }] }, { key: 'text', label: 'Words', kind: 'text', required: true, max: 40 }] }] },
  { type: 'signup', name: 'WhatsApp sign-up', help: 'Collects numbers for new drops. See them under Customers.', fields: [title, { ...text, kind: 'longtext' }, { key: 'buttonText', label: 'Words on the button', kind: 'text', max: 24 }] },
  { type: 'band', name: 'Page heading', help: 'The coloured band at the top of a page.', fields: [{ ...title, label: 'Page title', help: 'Say what the page is about. Google reads this first.' }, { key: 'hook', label: 'Hook', kind: 'text', max: 60 }, { ...text, kind: 'longtext', label: 'Short text' }, mood] },
  { type: 'story', name: 'Photo with text', help: 'An arched photo beside a few paragraphs.', fields: [title, { key: 'text', label: 'Text', kind: 'longtext', required: true, help: 'Leave an empty line between paragraphs.' }, image, { key: 'side', label: 'Photo side', kind: 'select', options: [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }] }] },
  { type: 'points', name: 'Points in columns', help: 'Short points side by side, for example how something works.', fields: [title, text, look, { key: 'items', label: 'Points', kind: 'list', required: true, max: 8, fields: [title, { ...text, kind: 'longtext', required: true, max: 400 }] }] },
  { type: 'faq', name: 'Questions and answers', help: 'Opens and closes when tapped.', fields: [title, { key: 'items', label: 'Questions', kind: 'list', required: true, max: 30, fields: [{ key: 'q', label: 'Question', kind: 'text', required: true, max: 160 }, { key: 'a', label: 'Answer', kind: 'longtext', required: true, max: 1200 }] }] },
  { type: 'text', name: 'Plain text', help: 'For policies and long reading.', fields: [{ ...title, required: false }, { key: 'text', label: 'Text', kind: 'longtext', required: true, max: 20000, help: 'Leave an empty line between paragraphs.' }] },
  { type: 'business', name: 'Business details', help: 'Shows your legal name, address, customer care and grievance officer. Filled in from Settings, Store details.', fields: [] },
  { type: 'callout', name: 'Button strip', help: 'One line with a button.', fields: [title, text, button] },
  { type: 'contact', name: 'Message form', help: 'Messages arrive under Customers.', fields: [title, { ...text, kind: 'longtext' }] },
];

const cell = (f) => {
  switch (f.kind) {
    case 'text': case 'longtext': {
      const s = z.string().trim().max(f.max ?? 5000, `Keep this under ${f.max ?? 5000} letters`);
      return f.required ? s.min(1, 'Please fill this in') : s.default('');
    }
    case 'number': return z.coerce.number().min(0).max(f.max ?? 1e6).optional();
    case 'toggle': return z.boolean().default(false);
    case 'select': return z.enum(f.options.map((o) => o.value)).default(f.options[0].value);
    case 'color': return z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Pick a colour').default('#4B0A18');
    case 'image': return f.required ? Img : Img.nullish();
    case 'link': return Link.nullish();
    case 'collection': return z.union([slug, z.literal('')]).default('');
    case 'products': case 'collections': case 'posts': {
      const a = z.array(slug).max(f.max ?? 50, `Pick up to ${f.max ?? 50}`);
      return f.required ? a.min(1, 'Pick at least one') : a.default([]);
    }
    case 'list': {
      const a = z.array(z.object(shape(f.fields))).max(f.max ?? 50, `Up to ${f.max ?? 50}`);
      return f.required ? a.min(1, 'Add at least one') : a.default([]);
    }
  }
};
const shape = (fields) => Object.fromEntries(fields.map((f) => [f.key, cell(f)]));
const schemas = new Map(sectionTypes.map((t) => [t.type, z.object(shape(t.fields))]));

export function parseSections(list) {
  const base = z.array(z.object({ id: z.string().min(1).max(60), type: z.string(), live: z.boolean(), props: z.record(z.string(), z.any()) })).max(40).safeParse(list);
  if (!base.success) throw new HttpError(400, 'The page could not be read. Please reload and try again.');
  const fields = {};
  const sections = base.data.map((s, i) => {
    const schema = schemas.get(s.type);
    if (!schema) throw new HttpError(400, `Unknown section: ${s.type}`);
    const r = schema.safeParse(s.props);
    if (!r.success) for (const e of r.error.issues) fields[`sections.${i}.props.${e.path.join('.')}`] ??= e.message;
    return { ...s, props: r.data };
  });
  if (Object.keys(fields).length) throw new HttpError(400, 'Please check the highlighted boxes.', fields);
  if (new Set(sections.map((s) => s.id)).size !== sections.length) throw new HttpError(400, 'Two sections have the same id. Please reload and try again.');
  return sections;
}
