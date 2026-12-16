import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { media, rupees } from '@/lib/format';
import type { Img, Product } from '@/lib/types';
import { AddButton, SaveButton } from './buttons';

const paths: Record<string, ReactNode> = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" />,
  bag: <><path d="M5 8h14l1 12H4z" /><path d="M8.5 8a3.5 3.5 0 0 1 7 0" /></>,
  plus: <path d="M12 6v12M6 12h12" />,
  home: <path d="M4 11 12 4l8 7v9H4z" />,
  grid: <path d="M4 4h6.5v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  user: <><circle cx="12" cy="8" r="3.8" /><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6" /></>,
  cash: <><rect x="3" y="6.500" width="18" height="11" rx="1.5" /><circle cx="12" cy="12" r="2.5" /></>,
  return: <><path d="M4 9h11a5 5 0 0 1 0 10H8" /><path d="M8 5 4 9l4 4" /></>,
  box: <path d="M4 9h16v11H4zM3 6h18v3H3zM12 6v14M12 6c-4 0-5-3-3-3s3 3 3 3 1-3 3-3 1 3-3 3" />,
  chat: <path d="M4 20l1.400-4A8 8 0 1 1 9 19z" />,
  truck: <><path d="M3 7h11v9H3zM14 10.500h4l3 3V16h-7z" /><circle cx="7.500" cy="17.500" r="1.800" /><circle cx="17" cy="17.500" r="1.800" /></>,
  down: <path d="m7 10 5 5 5-5" />,
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  pause: <path d="M9 6v12M15 6v12" />,
  play: <path d="M8 5.500v13l10.500-6.500z" />,
};
export const Icon = ({ name }: { name: string }) => <svg className="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;

const star = 'M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z';
export const Star = ({ size = 24, className, style }: { size?: number; className?: string; style?: CSSProperties }) => <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} style={style}><path d={star} /></svg>;

const widths = [160, 320, 640, 960, 1440];
/** `sizes` = how wide the photo is on screen, so phones never download more than they need. */
export function Photo({ img, sizes, eager, alt, max = 1440 }: { img: Img; sizes: string; eager?: boolean; alt?: string; max?: number }) {
  const set = widths.filter((w) => w <= max).map((w) => `${media(img.id, w)} ${w}w`).join(', ');
  return <img src={media(img.id, Math.min(640, max))} srcSet={set} sizes={sizes} alt={alt ?? img.alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" style={img.pos ? { objectPosition: img.pos } : undefined} />;
}
export const Arch = ({ children, className = '' }: { children: ReactNode; className?: string }) => <span className={`ar ${className}`}><span>{children}</span></span>;

export const Heading = ({ title, text, foil }: { title: string; text?: string; foil?: boolean }) => (
  <div className="tt rv"><h2 className={foil ? 'foil' : undefined}>{title}</h2>{text && <p>{text}</p>}{!foil && <i />}</div>
);
export const Paragraphs = ({ text, className = 'j' }: { text: string; className?: string }) => <>{text.split(/\n\s*\n/).map((p, i) => <p key={i} className={className} lang="en-GB">{p}</p>)}</>;
export const Json = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;

export const Price = ({ p }: { p: Product }) => <b>{rupees(p.price)}{p.mrp ? <s className="old">{rupees(p.mrp)}</s> : null}</b>;
export function Card({ p, eager }: { p: Product; eager?: boolean }) {
  const first = { slug: p.slug, name: p.name, image: p.images[0] };
  return (
    <article className="pc">
      <Link className="q" href={`/product/${p.slug}`} prefetch={false} tabIndex={-1} aria-hidden="true"><Photo img={p.images[0]} alt="" sizes="(max-width:820px) 46vw, 230px" max={640} eager={eager} /></Link>
      <SaveButton slug={p.slug} name={p.name} />
      <div className="r">
        <Link href={`/product/${p.slug}`} prefetch={false}><span className="n">{p.name}</span><span className="hk">{p.hook}</span>{p.stock > 0 ? <Price p={p} /> : <b><span className="sold">Sold out</span></b>}</Link>
        {p.stock > 0 && <AddButton item={first} />}
      </div>
    </article>
  );
}
export const Cards = ({ items, grid }: { items: Product[]; grid?: boolean }) => <div className={`g5 sg2 ${grid ? 'gr' : ''}`}>{items.map((p) => <Card key={p.slug} p={p} />)}</div>;

export function Crumbs({ trail }: { trail: { name: string; path: string }[] }) {
  return <nav className="w bc" aria-label="You are here">{trail.map((t, i) => (i < trail.length - 1 ? <span key={t.path}><Link href={t.path}>{t.name}</Link> / </span> : <span key={t.path} aria-current="page">{t.name}</span>))}</nav>;
}
