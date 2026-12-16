import type { MetadataRoute } from 'next';
import { getCollections, getPages, getPosts, getProducts, getSettings } from '@/lib/api';
import { media } from '@/lib/format';
import { abs, siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [s, pages, collections, products, posts] = await Promise.all([getSettings(), getPages(), getCollections(), getProducts(), getPosts()]);
  if (!s.indexable) return [];
  const pics = (list: { id: string }[]) => list.map((i) => siteUrl + media(i.id, 1440));
  return [
    ...pages.filter((p) => !p.seo.noindex).map((p) => ({ url: abs(p.path) || siteUrl, lastModified: p.updatedAt })),
    ...collections.filter((c) => c.count && !c.seo.noindex).map((c) => ({ url: abs(`/jewellery/${c.slug}`), lastModified: c.updatedAt })),
    ...products.filter((p) => !p.seo.noindex).map((p) => ({ url: abs(`/product/${p.slug}`), lastModified: p.updatedAt, images: pics(p.images) })),
    ...posts.filter((p) => !p.seo.noindex).map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: p.updatedAt, images: pics([p.image]) })),
  ];
}
