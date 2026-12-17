'use client';
import { useRef, useState } from 'react';
import { addToBag } from '@/lib/bag';
import { fly } from '@/lib/fly';
import { media, rupees } from '@/lib/format';
import type { Img } from '@/lib/types';

type Piece = { slug: string; name: string; price: number; image: Img };
const Pic = ({ p, w }: { p: Piece; w: number }) => <img src={media(p.image.id, 160)} srcSet={`${media(p.image.id, 160)} 160w, ${media(p.image.id, 320)} 320w`} sizes={`${w}px`} alt="" loading="lazy" decoding="async" />;

export default function BoxBuilder({ pieces, count, price, title, size }: { pieces: Piece[]; count: number; price: number; title: string; size: 'small' | 'large' }) {
  const [picked, setPicked] = useState<string[]>(pieces.slice(0, count - 1).map((p) => p.slug));
  const [done, setDone] = useState(false);
  const chosen = picked.map((s) => pieces.find((p) => p.slug === s)!);
  const left = count - picked.length;
  const sum = chosen.reduce((a, p) => a + p.price, 0);
  const tap = (slug: string) => { setDone(false); setPicked((l) => (l.includes(slug) ? l.filter((x) => x !== slug) : l.length < count ? [...l, slug] : [...l.slice(1), slug])); };
  const msg = left ? `${picked.length} of ${count} chosen. Tap what you like.` : sum > price ? `You save ${rupees(sum - price)}. Nice picks.` : 'Nice picks.';
  const shelf = useRef<HTMLDivElement>(null);
  const add = () => {
    if (left) { // the box is not full yet: point at the pieces that can still go in
      shelf.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      shelf.current?.querySelectorAll("[aria-pressed='false']").forEach((b, i) => b.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: 460, delay: i * 70 }));
      return;
    }
    shelf.current?.querySelectorAll("[aria-pressed='true']").forEach((b, i) => setTimeout(() => fly(b, chosen[i]?.image.id), i * 130));
    addToBag(chosen, `Your box of ${count}`); setDone(true);
  };
  const button = <button className={`bt ${size === 'large' ? 'full' : ''}`} style={size === 'large' ? { marginTop: 20 } : undefined} onClick={add}>{left ? `Choose ${left} more` : done ? 'Added to bag' : `Add box for ${rupees(Math.min(price, sum))}`}</button>;
  const slots = <div className="sl" style={count > 4 ? { gridTemplateColumns: `repeat(${Math.ceil(count / 2)},1fr)` } : undefined}>{Array.from({ length: count }, (_, i) => <div key={chosen[i]?.slug ?? `empty-${i}`} onClick={() => chosen[i] && tap(chosen[i].slug)}>{chosen[i] ? <Pic p={chosen[i]} w={200} /> : <span>Tap a piece</span>}</div>)}</div>;

  if (size === 'large') return (
    <section className="w two" style={{ paddingBottom: 76 }}>
      <div ref={shelf} className="bigpk sg2" role="group" aria-label="Pieces to choose">
        {pieces.map((p) => <button key={p.slug} aria-pressed={picked.includes(p.slug)} onClick={() => tap(p.slug)}><span><Pic p={p} w={190} /></span><b>{p.name}</b><small>{rupees(p.price)}</small></button>)}
      </div>
      <aside className="bo dbx"><h2 className="foil" style={{ fontSize: 38, textAlign: 'center' }}>{title}</h2><p aria-live="polite" style={{ textAlign: 'center', margin: '2px 0 16px' }}>{msg}</p>{slots}{button}</aside>
    </section>
  );
  return (
    <section className="bx cv"><div className="w">
      <div className="rv"><h2 className="foil" style={{ fontSize: 'clamp(46px,calc(5.4 * var(--vw)),72px)' }}>{title}</h2><p aria-live="polite" style={{ margin: '12px 0 22px', fontSize: 18 }}>{msg}</p>{button}</div>
      <div className="bo rv">{slots}<div ref={shelf} className="pk" role="group" aria-label="Pieces to choose">{pieces.map((p) => <button key={p.slug} aria-pressed={picked.includes(p.slug)} aria-label={p.name} onClick={() => tap(p.slug)}><Pic p={p} w={80} /></button>)}</div></div>
    </div></section>
  );
}
