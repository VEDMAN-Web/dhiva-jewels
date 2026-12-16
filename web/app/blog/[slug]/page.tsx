import type { Metadata } from 'next';
import Link from 'next/link';
import { PostCards } from '@/components/sections';
import { Arch, Cards, Crumbs, Heading, Json, Paragraphs, Photo } from '@/components/ui';
import { getCollection, getPost, getPosts, getSettings, movedOrMissing, pick } from '@/lib/api';
import { readTime } from '@/lib/format';
import { crumbSchema, meta, postSchema } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };
export const dynamic = 'force-static';
export const generateStaticParams = () => [];

const load = async ({ params }: Props) => { const { slug } = await params; return (await getPost(slug)) ?? (await movedOrMissing(`/blog/${slug}`)); };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const b = await load(props);
  const settings = await getSettings();
  return meta({ path: `/blog/${b.slug}`, title: `${b.title} | ${settings.storeName}`, description: b.blocks[0]?.text ?? b.hook, share: b.share, seo: b.seo, settings, type: 'article' });
}

export default async function Article(props: Props) {
  const b = await load(props);
  const [settings, posts, pieces, c] = await Promise.all([getSettings(), getPosts(), pick(b.products), b.collection ? getCollection(b.collection) : null]);
  const trail = [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: b.title, path: `/blog/${b.slug}` }];
  const next = [...posts.filter((x) => x.topic === b.topic), ...posts.filter((x) => x.topic !== b.topic)].filter((x) => x.slug !== b.slug).slice(0, 3);
  return (
    <>
      <section className="pb"><p style={{ color: '#FFE9B0', fontWeight: 500 }}>{b.topic}, {readTime(b.blocks)} min read</p><h1 className="foil" style={{ maxWidth: '15em', margin: '6px auto 0', textWrap: 'balance' }}>{b.title}</h1>{b.hook && <p className="hkb">{b.hook}</p>}</section>
      <Crumbs trail={trail} />
      <article className="w art">
        <div className="bd1">
          {b.blocks.map((x, i) => <div key={i}>{x.heading && <h2>{x.heading}</h2>}{x.image && <figure className="bp"><Photo img={x.image} sizes="(max-width:820px) 92vw, 600px" max={1440} /></figure>}<Paragraphs text={x.text} /></div>)}
          {b.tip && <p className="tip">{b.tip}</p>}
          {c && <p style={{ marginTop: 24 }}><Link className="ob" href={`/jewellery/${c.slug}`}>Shop {c.name.toLowerCase()}</Link></p>}
        </div>
        <aside><Arch className="pz"><Photo img={b.image} sizes="300px" max={640} eager /></Arch></aside>
      </article>
      {pieces.length > 0 && <section className="w sec cv"><Heading title="Is story ke pieces" text="The jewellery we had in mind while writing this." /><Cards items={pieces} /></section>}
      {next.length > 0 && <section className="w sec cv" style={{ paddingBottom: 76 }}><Heading title="Aur padho" text="More short reads." /><PostCards posts={next} /></section>}
      <Json data={crumbSchema(trail)} /><Json data={postSchema(b, settings)} />
    </>
  );
}
