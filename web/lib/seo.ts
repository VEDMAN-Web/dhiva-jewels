import type { Metadata } from 'next';
import { media } from './format';
import type { Collection, Img, Post, Product, Seo, Settings } from './types';

export const siteUrl = (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
export const abs = (path: string) => siteUrl + (path === '/' ? '' : path);
const cut = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n - 1))}…`);

export function meta({ path, title, description, image, seo = {}, settings, type = 'website' }: { path: string; title: string; description: string; image?: Img | null; seo?: Seo; settings: Settings; type?: 'website' | 'article' }): Metadata {
  const t = seo.title || title;
  const d = seo.description || cut(description.replace(/\s+/g, ' ').trim(), 155);
  const pic = seo.image ?? image ?? settings.seo.image;
  const hidden = !settings.indexable || seo.noindex;
  return {
    title: t, description: d, alternates: { canonical: abs(path) || siteUrl },
    robots: hidden ? { index: false, follow: !settings.indexable ? false : true } : { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: { type, title: t, description: d, url: abs(path) || siteUrl, siteName: settings.storeName, locale: 'en_IN', ...(pic ? { images: [{ url: siteUrl + media(pic.id, 1440), alt: pic.alt }] } : {}) },
    twitter: { card: 'summary_large_image' },
  };
}

const org = `${siteUrl}/#store`;
const clean = (o: object): object => JSON.parse(JSON.stringify(o, (_, v) => (v === '' || v === null || (Array.isArray(v) && !v.length) ? undefined : v)));

const returns = (s: Settings) => s.returnsDays > 0 && {
  '@type': 'MerchantReturnPolicy', applicableCountry: 'IN', returnPolicyCountry: 'IN', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: s.returnsDays, returnMethod: 'https://schema.org/ReturnByMail', merchantReturnLink: `${siteUrl}/shipping-and-returns`,
};

export const storeSchema = (s: Settings) => clean({
  '@context': 'https://schema.org', '@graph': [
    { '@type': 'OnlineStore', '@id': org, name: s.storeName, url: siteUrl, description: s.tagline, logo: `${siteUrl}/icon.png`, image: `${siteUrl}/icon.png`, email: s.email, address: s.address, sameAs: [s.instagram].filter(Boolean),
      contactPoint: s.whatsapp ? { '@type': 'ContactPoint', contactType: 'customer service', telephone: `+${s.whatsapp}`, areaServed: 'IN' } : undefined, hasMerchantReturnPolicy: returns(s) || undefined },
    { '@type': 'WebSite', '@id': `${siteUrl}/#site`, url: siteUrl, name: s.storeName, publisher: { '@id': org }, inLanguage: 'en-IN' },
  ],
});

export const crumbSchema = (trail: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: abs(t.path) || siteUrl })),
});

export const productSchema = (p: Product, s: Settings, categoryName: string) => clean({
  '@context': 'https://schema.org', '@type': 'Product', '@id': `${abs(`/product/${p.slug}`)}#product`, name: p.name, description: p.description, sku: p.sku, image: p.images.map((i) => siteUrl + media(i.id, 1440)),
  brand: { '@type': 'Brand', name: s.storeName }, category: categoryName, color: p.tone === 'mixed' ? undefined : p.tone === 'gold' ? 'Gold colour' : 'Silver colour', material: p.material,
  offers: {
    '@type': 'Offer', url: abs(`/product/${p.slug}`), priceCurrency: 'INR', price: p.price.toFixed(2), itemCondition: 'https://schema.org/NewCondition', availability: `https://schema.org/${p.stock > 0 ? 'InStock' : 'OutOfStock'}`, seller: { '@id': org },
    hasMerchantReturnPolicy: returns(s) || undefined,
    shippingDetails: { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: s.delivery.fee, currency: 'INR' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
      deliveryTime: s.delivery.maxDays ? { '@type': 'ShippingDeliveryTime', transitTime: { '@type': 'QuantitativeValue', minValue: s.delivery.minDays, maxValue: s.delivery.maxDays, unitCode: 'DAY' } } : undefined },
  },
});

export const listSchema = (name: string, path: string, products: Product[]) => ({
  '@context': 'https://schema.org', '@type': 'CollectionPage', name, url: abs(path), isPartOf: { '@id': `${siteUrl}/#site` },
  mainEntity: { '@type': 'ItemList', numberOfItems: products.length, itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/product/${p.slug}`), name: p.name })) },
});

export const postSchema = (p: Post, s: Settings) => clean({
  '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.seo.description || p.hook, image: p.image && siteUrl + media(p.image.id, 1440), datePublished: p.publishedAt, dateModified: p.updatedAt,
  author: { '@type': 'Organization', '@id': org, name: s.storeName, url: siteUrl }, publisher: { '@id': org }, mainEntityOfPage: abs(`/blog/${p.slug}`), articleSection: p.topic, inLanguage: 'en-IN',
});

export function autoProductMeta(p: Product, c?: Collection) {
  const tone = p.tone === 'mixed' ? 'Two Tone' : p.tone === 'gold' ? 'Gold Colour' : 'Silver Colour';
  const kind = c ? (c.slug === 'earrings' ? c.name : c.name.replace(/s$/, '')) : 'Jewellery';
  const named = p.name.toLowerCase().includes(kind.toLowerCase());
  return { title: `${p.name}${named ? ` in ${tone}` : `, ${tone} ${kind}`}, ₹${p.price} | Dhiva`, description: `${p.name} in ${tone.toLowerCase()} for ₹${p.price}. ${p.description}` };
}
