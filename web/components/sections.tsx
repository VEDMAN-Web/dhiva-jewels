import Link from 'next/link';
import type { ReactNode } from 'react';
import { getCollectionProducts, getPosts, getProducts, getSettings, pick } from '@/lib/api';
import { readTime } from '@/lib/format';
import type { Link as To, Post, Section } from '@/lib/types';
import BoxBuilder from './BoxBuilder';
import { ContactForm, SignupForm } from './forms';
import Hero from './Hero';
import { Arch, Cards, Heading, Icon, Paragraphs, Photo, Price, Star } from './ui';

// The shape of each section's props is defined in api/src/sections.js.
type P = Section['props'];
const Go = ({ to, className }: { to?: To | null; className: string }) => (to?.href && to.label ? <Link className={className} href={to.href}>{to.label}</Link> : null);
const bands = { wine: '', emerald: 'g', gold: 'gd' } as Record<string, string>;

async function HeroSection({ p }: { p: P }) {
  const tiles = await pick(p.products);
  return (
    <Hero slides={p.slides} heading={p.heading} seconds={Math.max(3, p.seconds || 5)} tiles={tiles.length > 0 && <div className="dk">{tiles.map((t) => <Link key={t.slug} className="glass" href={`/product/${t.slug}`} prefetch={false}><span><Photo img={t.images[0]} alt="" sizes="112px" max={320} /></span>{t.name}<br /><Price p={t} /></Link>)}</div>}>
      <Star className="sp" size={22} style={{ left: '47%', top: '12%' }} /><Star className="sp" size={14} style={{ left: '52%', top: '62%', animationDelay: '1.1s' }} /><Star className="sp" size={18} style={{ left: '93%', top: '20%', animationDelay: '.6s' }} />
      {p.badge && <Link className="mg" href="/jewellery"><span>{p.badgeTop}</span><b>{p.badge}</b><span>{p.badgeBottom}</span></Link>}
    </Hero>
  );
}

async function Ribbon() {
  const { ribbon, offer } = await getSettings();
  if (!ribbon.length) return null;
  const half = Array.from({ length: Math.max(2, Math.ceil(12 / ribbon.length)) }, () => ribbon).flat();
  return <Link className="mq" href={offer.on ? '/offers/3-for-999' : '/jewellery'} style={{ display: 'block' }} aria-label={`${ribbon.join('. ')}.`}><div aria-hidden="true">{[...half, ...half].map((t, i) => <span key={i}>{t}<Star size={15} /></span>)}</div></Link>;
}

const Arches = ({ p }: { p: P }) => (
  <section className="w sec cv"><Heading title={p.title} text={p.text} />
    <nav className="ca sg2" aria-label="Categories">{p.items.map((x: P, i: number) => <Link key={i} href={x.href}><Arch><Photo img={x.image} alt="" sizes="(max-width:820px) 30vw, 162px" max={640} /></Arch>{x.label}</Link>)}</nav>
  </section>
);

async function ProductRow({ p }: { p: P }) {
  const limit = p.limit || 5;
  const all = p.source === 'collection' && p.collection ? (await getCollectionProducts(p.collection)) ?? [] : p.source === 'picked' ? await pick(p.products) : (await getProducts()).filter((x) => x.isNew);
  const items = all.slice(0, limit);
  if (!items.length) return null;
  const body = <><Heading title={p.title} text={p.text} foil={p.look === 'emerald'} /><Cards items={items} />{p.button?.href && <div style={{ textAlign: 'center', paddingTop: 30 }}><Go to={p.button} className={p.look === 'emerald' ? 'bt' : 'ob'} /></div>}</>;
  return p.look === 'emerald' ? <section className="dr cv" style={{ marginTop: 76 }}><div className="w">{body}</div></section> : <section className="w sec cv">{body}</section>;
}

const Vibes = ({ p }: { p: P }) => (
  <section className="w sec cv"><Heading title={p.title} text={p.text} />
    <div className="vb sg2">{p.items.map((x: P, i: number) => <Link key={i} href={x.href} style={{ backgroundColor: x.color }}><h3>{x.title}</h3><small>{x.text}</small><Arch><Photo img={x.image} alt="" sizes="130px" max={320} /></Arch></Link>)}</div>
  </section>
);

async function Spotlight({ p }: { p: P }) {
  const items = await pick(p.products);
  return (
    <section className="w cv" style={{ paddingTop: 96 }}><div className="sv rv">
      <Arch className="pz"><Link className="fill" href={p.button?.href || '/jewellery'} tabIndex={-1}><Photo img={p.image} sizes="(max-width:820px) 120px, 270px" max={640} /></Link></Arch>
      <div><h2 style={{ fontSize: 44 }}>{p.title}</h2><p className="j" lang="en-GB" style={{ margin: '10px 0 18px' }}>{p.text}</p><Go to={p.button} className="bk" /></div>
      <div className="x">{items.map((t) => <Link key={t.slug} href={`/product/${t.slug}`} prefetch={false}><span><Photo img={t.images[0]} alt="" sizes="(max-width:820px) 22vw, 130px" max={320} /></span>{t.name}<br /><Price p={t} /></Link>)}</div>
    </div></section>
  );
}

async function Box({ p }: { p: P }) {
  const { offer } = await getSettings();
  const pieces = (await pick(p.products)).filter((x) => x.stock > 0);
  if (!offer.on || pieces.length < offer.count) return null;
  return <BoxBuilder title={p.title} size={p.size} count={offer.count} price={offer.price} pieces={pieces.map((x) => ({ slug: x.slug, name: x.name, price: x.price, image: x.images[0] }))} />;
}

export const PostCards = ({ posts }: { posts: Post[] }) => (
  <div className="g3b sg2">{posts.map((b) => <Link key={b.slug} className="bc1" href={`/blog/${b.slug}`}><span className="q"><Photo img={b.image} alt="" sizes="118px" max={320} /></span><span><span className="mt">{b.topic}, {readTime(b.blocks)} min read</span><b>{b.title}</b><small>{b.hook}</small></span></Link>)}</div>
);
async function BlogRow({ p }: { p: P }) {
  const posts = (await getPosts()).slice(0, p.limit || 3);
  if (!posts.length) return null;
  return <section className="w sec cv"><Heading title={p.title} text={p.text} /><PostCards posts={posts} />{p.button?.href && <div style={{ textAlign: 'center', paddingTop: 30 }}><Go to={p.button} className="ob" /></div>}</section>;
}

const TrustBar = ({ p }: { p: P }) => <section className="w cv" style={{ paddingBottom: 56 }}><div className="fx sg2">{p.items.map((x: P, i: number) => <span key={i}><Link href={x.icon === 'chat' ? '/help' : '/shipping-and-returns'}><Icon name={x.icon} />{x.text}</Link></span>)}</div></section>;
const Signup = ({ p }: { p: P }) => <section className="sg cv"><div className="w"><div className="rv"><h2 className="foil">{p.title}</h2>{p.text && <p className="j" lang="en-GB">{p.text}</p>}</div><SignupForm button={p.buttonText || 'Tell me first'} /></div></section>;

export const Band = ({ title, hook, text, mood = 'wine', children }: { title: string; hook?: string; text?: string; mood?: string; children?: ReactNode }) => (
  <section className={`pb ${bands[mood]}`}><h1 className="foil">{title}</h1>{hook && <p className="hkb">{hook}</p>}{text && <p className="jc">{text}</p>}{children}</section>
);

const Story = ({ p }: { p: P }) => {
  const photo = <Arch className="pz"><Photo img={p.image} sizes="270px" max={640} /></Arch>;
  const words = <div><h2>{p.title}</h2><Paragraphs text={p.text} /></div>;
  return <section className="w cv" style={{ paddingTop: 72, paddingBottom: 8, maxWidth: 1040 }}><div className={`st2 rv ${p.side === 'right' ? 'rv2' : ''}`}>{p.side === 'right' ? <>{words}{photo}</> : <>{photo}{words}</>}</div></section>;
};
const Points = ({ p }: { p: P }) => {
  const dark = p.look === 'emerald';
  const body = <><Heading title={p.title} text={p.text} foil={dark} /><div className={`${p.items.length === 4 ? 'g4' : 'g3'} sg2`}>{p.items.map((x: P, i: number) => <div className="nb" key={i}><h3>{x.title}</h3><p className="j" lang="en-GB" style={dark ? { color: '#DDE9DE' } : undefined}>{x.text}</p></div>)}</div></>;
  return dark ? <section className="dr cv" style={{ marginTop: 72 }}><div className="w">{body}</div></section> : <section className="w sec cv" style={{ paddingBottom: 76 }}>{body}</section>;
};
const Faq = ({ p }: { p: P }) => <section className="w" style={{ paddingTop: 44, paddingBottom: 30, maxWidth: 860 }}><h2 style={{ marginBottom: 18 }}>{p.title}</h2>{p.items.map((x: P, i: number) => <details key={i} open={i === 0}><summary>{x.q}<Icon name="down" /></summary><Paragraphs text={x.a} /></details>)}</section>;
const Words = ({ p }: { p: P }) => <section className="w prose" style={{ paddingTop: 44, paddingBottom: 44, maxWidth: 820 }}>{p.title && <h2 style={{ marginTop: 0 }}>{p.title}</h2>}<Paragraphs text={p.text} /></section>;
const Business = async () => {
  const { storeName, address, email, whatsapp, business: b } = await getSettings();
  const rows = [['Store', storeName], ['Legal name', b?.name], ['Address', address], ['Customer care', [email, whatsapp && `WhatsApp +${whatsapp}`].filter(Boolean).join(', ')], ['Grievance officer', b?.officer && [b.officer, b.officerRole, b.officerEmail, b.officerPhone].filter(Boolean).join(', ')]].filter(([, v]) => v);
  return <section className="w prose" style={{ paddingBottom: 72, maxWidth: 820 }}><h2 style={{ marginTop: 0 }}>How to reach us</h2>{rows.length > 1 && <table className="spec"><tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>}<p style={{ marginTop: 14 }}>Send us a message from the <Link href="/help" style={{ textDecoration: 'underline' }}>Help page</Link> and we will get back to you.</p></section>;
};
const Callout = ({ p }: { p: P }) => <section className="w cv" style={{ paddingTop: 72, paddingBottom: 72 }}><div className="em" style={{ padding: 0 }}><h2>{p.title}</h2>{p.text && <p>{p.text}</p>}<Go to={p.button} className="bk" /></div></section>;
const Contact = ({ p }: { p: P }) => <section className="w" style={{ paddingTop: 30, paddingBottom: 76, maxWidth: 560 }}><div className="pn"><h2>{p.title}</h2>{p.text && <p className="j" lang="en-GB">{p.text}</p>}<ContactForm /></div></section>;

export function Sections({ list }: { list: Section[] }) {
  return list.map(({ id, type, props: p }) => {
    switch (type) {
      case 'hero': return <HeroSection key={id} p={p} />;
      case 'ribbon': return <Ribbon key={id} />;
      case 'arches': return <Arches key={id} p={p} />;
      case 'productRow': return <ProductRow key={id} p={p} />;
      case 'vibes': return <Vibes key={id} p={p} />;
      case 'spotlight': return <Spotlight key={id} p={p} />;
      case 'boxBuilder': return <Box key={id} p={p} />;
      case 'blogRow': return <BlogRow key={id} p={p} />;
      case 'trustBar': return <TrustBar key={id} p={p} />;
      case 'signup': return <Signup key={id} p={p} />;
      case 'band': return <Band key={id} {...p} />;
      case 'story': return <Story key={id} p={p} />;
      case 'points': return <Points key={id} p={p} />;
      case 'faq': return <Faq key={id} p={p} />;
      case 'text': return <Words key={id} p={p} />;
      case 'business': return <Business key={id} />;
      case 'callout': return <Callout key={id} p={p} />;
      case 'contact': return <Contact key={id} p={p} />;
      default: return null;
    }
  });
}
