import { getCollections, getProducts, getSettings } from '@/lib/api';
import { media } from '@/lib/format';
import { abs, siteUrl } from '@/lib/seo';

// Product list for Google Merchant Center (free Shopping listings).
export const dynamic = 'force-dynamic';
const x = (s: string | number) => String(s).replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);
const taxonomy: Record<string, number> = { necklaces: 196, earrings: 194, rings: 200, bracelets: 191 };

export async function GET() {
  const [s, products, collections] = await Promise.all([getSettings(), getProducts(), getCollections()]);
  const names = new Map(collections.map((c) => [c.slug, c.name]));
  const items = products.filter((p) => p.images.length).map((p) => `<item><g:id>${x(p.sku)}</g:id><g:title>${x(p.name)} ${p.tone === 'silver' ? 'Silver' : 'Gold'} Colour Imitation ${x(names.get(p.category) ?? 'Jewellery')}</g:title><g:description>${x(p.description)}</g:description><g:link>${x(abs(`/product/${p.slug}`))}</g:link><g:image_link>${x(siteUrl + media(p.images[0].id, 1440))}</g:image_link>${p.images.slice(1, 10).map((i) => `<g:additional_image_link>${x(siteUrl + media(i.id, 1440))}</g:additional_image_link>`).join('')}<g:availability>${p.stock > 0 ? 'in_stock' : 'out_of_stock'}</g:availability><g:price>${p.mrp ?? p.price}.00 INR</g:price>${p.mrp ? `<g:sale_price>${p.price}.00 INR</g:sale_price>` : ''}<g:brand>${x(s.storeName)}</g:brand><g:condition>new</g:condition><g:identifier_exists>no</g:identifier_exists>${taxonomy[p.category] ? `<g:google_product_category>${taxonomy[p.category]}</g:google_product_category>` : ''}<g:product_type>${x(names.get(p.category) ?? 'Jewellery')}</g:product_type><g:color>${p.tone === 'mixed' ? 'Gold/Silver' : p.tone === 'gold' ? 'Gold' : 'Silver'}</g:color><g:gender>female</g:gender><g:age_group>adult</g:age_group>${p.material ? `<g:material>${x(p.material)}</g:material>` : ''}<g:shipping><g:country>IN</g:country><g:price>${s.delivery.fee}.00 INR</g:price></g:shipping></item>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${x(s.storeName)}</title><link>${x(siteUrl)}</link><description>${x(s.tagline)}</description>${items.join('')}</channel></rss>`, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
