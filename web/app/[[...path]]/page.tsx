import type { Metadata } from 'next';
import Listing from '@/components/Listing';
import { PostCards, Sections } from '@/components/sections';
import { Crumbs, Json } from '@/components/ui';
import { getPage, getPages, getPosts, getProducts, getSettings, movedOrMissing } from '@/lib/api';
import { crumbSchema, listSchema, meta } from '@/lib/seo';
import type { Img } from '@/lib/types';

// Every page made of sections: home, story, help, offer, policies and any page added in admin.
type Props = { params: Promise<{ path?: string[] }> };
export const dynamic = 'force-static';
export const generateStaticParams = () => [];

async function load({ params }: Props) {
  const path = `/${((await params).path ?? []).join('/')}`;
  const ref = (await getPages()).find((p) => p.path === path);
  const page = ref && (await getPage(ref.key));
  return page || movedOrMissing(path);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await load(props);
  const settings = await getSettings();
  const first = page.sections[0]?.props ?? {};
  const image: Img | undefined = first.slides?.[0]?.image ?? page.sections.find((s) => s.props.image)?.props.image;
  return meta({ path: page.path, title: `${first.title ?? page.name} | ${settings.storeName}`, description: first.text || settings.tagline, image, seo: page.seo, settings });
}

export default async function Page(props: Props) {
  const page = await load(props);
  const [top, ...rest] = page.key === 'jewellery' || page.key === 'blog' ? [page.sections.slice(0, 1), page.sections.slice(1)] : [page.sections];
  const trail = [{ name: 'Home', path: '/' }, { name: page.name, path: page.path }];
  const products = page.key === 'jewellery' ? await getProducts() : [];
  return (
    <>
      <Sections list={top} />
      {page.key !== 'home' && <Json data={crumbSchema(trail)} />}
      {page.key === 'jewellery' && <><Listing products={products} /><Json data={listSchema(page.name, page.path, products)} /></>}
      {page.key === 'blog' && <><Crumbs trail={trail} /><section className="w" style={{ paddingTop: 28, paddingBottom: 76 }}><PostCards posts={await getPosts()} /></section></>}
      {rest.map((list, i) => <Sections key={i} list={list} />)}
    </>
  );
}
