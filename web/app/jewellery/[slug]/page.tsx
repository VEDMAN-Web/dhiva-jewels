import type { Metadata } from 'next';
import Listing from '@/components/Listing';
import { Band } from '@/components/sections';
import { Crumbs, Json, Paragraphs } from '@/components/ui';
import { getCollection, getCollectionProducts, getSettings, movedOrMissing } from '@/lib/api';
import { crumbSchema, listSchema, meta } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };
export const dynamic = 'force-static';
export const generateStaticParams = () => [];

async function load({ params }: Props) {
  const { slug } = await params;
  const c = (await getCollection(slug)) ?? (await movedOrMissing(`/jewellery/${slug}`));
  return { c, products: (await getCollectionProducts(slug)) ?? [] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { c, products } = await load(props);
  const settings = await getSettings();
  const from = products.length ? ` from ₹${Math.min(...products.map((p) => p.price))}` : '';
  return meta({ path: `/jewellery/${c.slug}`, title: `${c.h1}${from} | ${settings.storeName}`, description: c.intro, image: c.image ?? products[0]?.images[0], seo: { ...c.seo, noindex: c.seo.noindex || !products.length }, settings });
}

export default async function CollectionPage(props: Props) {
  const { c, products } = await load(props);
  const path = `/jewellery/${c.slug}`;
  const trail = [{ name: 'Home', path: '/' }, { name: 'Jewellery', path: '/jewellery' }, { name: c.name, path }];
  return (
    <>
      <Band title={c.h1} hook={c.hook} text={c.intro} />
      <Crumbs trail={trail} />
      <Listing products={products} current={c.slug} />
      {c.body && <section className="about w prose"><Paragraphs text={c.body} /></section>}
      <div style={{ height: 72 }} />
      <Json data={crumbSchema(trail)} /><Json data={listSchema(c.h1, path, products)} />
    </>
  );
}
