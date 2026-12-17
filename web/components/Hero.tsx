'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { media } from '@/lib/format';
import type { Img, Link as To } from '@/lib/types';

type Slide = { image: Img; title: string; text: string; button?: To; mood: 'wine' | 'emerald' | 'gold' };
const mood = { wine: 't0', emerald: 't1', gold: 't2' };
const widths = [320, 640, 960];
const srcSet = (id: string) => widths.map((w) => `${media(id, w)} ${w}w`).join(', ');
const photoSizes = '(max-width:820px) 290px, 482px';

export default function Hero({ slides, heading, seconds, tiles, children }: { slides: Slide[]; heading: string; seconds: number; tiles: ReactNode; children: ReactNode }) {
  const [now, setNow] = useState({ i: 0, was: -1 });
  const [paused, setPaused] = useState(false);
  const [rest, setRest] = useState(false); // the other photos wait until the page is usable
  const touch = useRef(0);
  const seen = useRef(true);
  const root = useRef<HTMLElement>(null);
  const first = now.was < 0;
  const many = slides.length > 1;
  const go = useCallback((n: number) => setNow((p) => { const i = (n + slides.length) % slides.length; return i === p.i ? p : { i, was: p.i }; }), [slides.length]);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off') setPaused(true);
    const load = () => setTimeout(() => setRest(true), 600);
    if (document.readyState === 'complete') load(); else addEventListener('load', load, { once: true });
    const eye = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.2 });
    if (root.current) eye.observe(root.current);
    return () => { removeEventListener('load', load); eye.disconnect(); };
  }, []);
  useEffect(() => {
    if (paused || !many || !rest) return;
    const t = setInterval(() => { if (seen.current && !document.hidden) go(now.i + 1); }, seconds * 1000);
    return () => clearInterval(t);
  }, [paused, many, rest, seconds, now.i, go]);

  const s = slides[now.i];
  const before = slides[now.was]?.mood;
  const was = before && before !== s.mood ? mood[before] : ''; // the old colour stays underneath while the new one spreads over it
  return (
    <section ref={root} className={`hero s2 hv ${mood[s.mood]}`} aria-roledescription="carousel" aria-label="Featured looks"
      onTouchStart={(e) => { touch.current = e.changedTouches[0].clientX; }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (many && Math.abs(d) > 45) go(now.i + (d < 0 ? 1 : -1)); }}>
      {was && <div className={`hb ${was.replace('t', 'b')}`} />}
      {was && <div key={`w${now.i}`} className={`hw ${mood[s.mood].replace('t', 'w')}`} onAnimationEnd={(e) => { e.currentTarget.hidden = true; }} />}
      <div key={`b${now.i}`} className={`hb ${mood[s.mood].replace('t', 'b')} ${was ? 'new' : ''}`} />
      <div className="af" />
      <div className="hi">
        {slides.map((x, i) => (
          <div key={x.image.id + i} className={`hs ${i === now.i ? `on x${i % 3} ${first ? 'first' : ''}` : i === now.was ? 'was' : ''}`} aria-hidden={i !== now.i}>
            {(i === 0 || rest) && <img src={media(x.image.id, 640)} srcSet={srcSet(x.image.id)} sizes={photoSizes} alt={x.image.alt} width={482} height={678} fetchPriority={i === 0 ? 'high' : 'low'} decoding={i === 0 ? 'sync' : 'async'} style={{ objectPosition: x.image.pos }} />}
          </div>
        ))}
        {s.button?.href && <Link className="hl" href={s.button.href} tabIndex={-1} aria-hidden="true" />}
      </div>
      {children}
      <div className={`hx ${first ? 'first' : ''}`}>
        <h1 className="say">{heading}</h1>
        <div className={`ht1 ${first ? 'first' : ''}`} key={now.i}>
          <p className="foil hk1">{s.title}</p>
          <p className="jp" lang="en-GB">{s.text}</p>
          {s.button?.href && <Link className="bt" href={s.button.href}>{s.button.label}</Link>}
        </div>
      </div>
      {tiles}
      {many && (
        <div className={`th ${paused ? 'ps1' : ''}`} style={{ '--secs': `${seconds}s` } as React.CSSProperties} role="group" aria-label="Choose a look">
          {slides.map((x, i) => (
            <button key={x.image.id + i} aria-pressed={i === now.i} aria-label={`Look ${i + 1}`} onClick={() => go(i)}>
              <span>{rest && <img src={media(x.image.id, 160)} alt="" width={46} height={60} style={{ objectPosition: x.image.pos }} />}</span><span className="pb1" />
            </button>
          ))}
          <button className="pp" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setPaused(!paused)}><svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d={paused ? 'M8 5.500v13l10.500-6.500z' : 'M9 6v12M15 6v12'} /></svg></button>
        </div>
      )}
    </section>
  );
}
