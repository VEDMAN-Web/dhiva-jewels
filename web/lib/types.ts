export type Img = { id: string; alt: string; pos?: string };
export type Seo = { title?: string; description?: string; image?: Img | null; noindex?: boolean };
export type Link = { label: string; href: string };
export type Product = {
  id: string; slug: string; name: string; sku: string; hook: string; description: string; price: number; mrp?: number | null; category: string; collections: string[];
  tone: 'gold' | 'silver' | 'mixed'; images: Img[]; stock: number; isNew: boolean; details: { label: string; value: string }[]; material?: string; updatedAt: string; seo: Seo;
};
export type Collection = { id: string; slug: string; name: string; h1: string; hook: string; intro: string; body: string; kind: 'category' | 'collection'; image?: Img | null; count: number; updatedAt: string; seo: Seo };
export type Post = { id: string; slug: string; title: string; hook: string; topic: string; image: Img; blocks: { heading: string; text: string }[]; tip: string; products: string[]; collection: string; publishedAt: string; updatedAt: string; seo: Seo };
export type Section = { id: string; type: string; props: any };
export type PageRef = { key: string; path: string; name: string; updatedAt: string; seo: Seo };
export type Page = PageRef & { sections: Section[] };
export type Settings = {
  storeName: string; tagline: string; whatsapp: string; instagram: string; email: string; address: string; ribbon: string[]; nav: Link[]; footer: { title: string; links: Link[] }[]; footerText: string;
  offer: { on: boolean; count: number; price: number; label: string }; delivery: { fee: number; freeAbove: number; minDays: number; maxDays: number };
  returnsDays: number; cod: boolean; giftBox: boolean; motion: boolean; indexable: boolean; seo: Seo;
};
export type QuoteItem = { slug: string; name: string; hook: string; price: number; qty: number; image: Img; stock: number };
export type Quote = { items: QuoteItem[]; count: number; subtotal: number; discount: number; delivery: number; total: number; toNext: number };
export type Order = {
  number: string; status: string; items: { slug: string; name: string; price: number; qty: number; image: Img }[]; subtotal: number; discount: number; delivery: number; total: number;
  payment: { method: string; paid: boolean }; tracking?: { courier: string; url: string }; history: { status: string; at: string }[]; createdAt: string;
};
