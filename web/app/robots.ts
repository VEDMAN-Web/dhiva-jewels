import type { MetadataRoute } from 'next';
import { getSettings } from '@/lib/api';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export default async function robots(): Promise<MetadataRoute.Robots> {
  const { indexable } = await getSettings();
  // While hidden, pages carry "noindex". Google must be able to open them to see it, so nothing is blocked here.
  return { rules: { userAgent: '*', allow: '/', disallow: ['/backend/', '/api/'] }, ...(indexable ? { sitemap: `${siteUrl}/sitemap.xml` } : {}) };
}
