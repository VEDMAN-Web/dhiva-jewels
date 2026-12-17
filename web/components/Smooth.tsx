'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Keeps scrolling smooth. Endless animations (shimmer, glow, floating) rest while the page moves and while they are off screen.
    After the page has loaded, the sections further down are prepared one by one, so nothing has to be built while scrolling. */
export default function Smooth() {
  const path = usePathname();
  useEffect(() => {
    const parts = [...document.querySelectorAll('.hd, main > *, .ft')];
    const shown = new Set<Element>();
    let moving = false;
    const phone = matchMedia('(max-width: 820px)').matches;
    let idle: ReturnType<typeof setTimeout>;
    const apply = () => {
      for (const a of document.getAnimations()) {
        const target = (a.effect as KeyframeEffect | null)?.target;
        if (!target || a.timeline !== document.timeline || a.effect!.getTiming().iterations !== Infinity) continue;
        const part = target.closest('.hd, main > *, .ft');
        const run = !part || (shown.has(part) && (!moving || (!phone && part.classList.contains('mq'))));
        if (run ? a.playState === 'paused' : a.playState === 'running') a[run ? 'play' : 'pause']();
      }
    };
    const eye = new IntersectionObserver((list) => { for (const e of list) shown[e.isIntersecting ? 'add' : 'delete'](e.target); apply(); });
    parts.forEach((p) => eye.observe(p));
    const bar = document.querySelector('.hd')!;
    const onScroll = () => {
      bar.classList.toggle('past', scrollY > 260);
      if (!moving) { moving = true; apply(); }
      clearTimeout(idle);
      idle = setTimeout(() => { moving = false; apply(); }, phone ? 700 : 180); // on phones one swipe follows another, so wait a little longer
    };
    addEventListener('scroll', onScroll, { passive: true });

    const waiting = [...document.querySelectorAll<HTMLElement>('main > .cv')];
    let next: ReturnType<typeof setTimeout>;
    const prepare = () => { const s = waiting.shift(); if (s) { s.style.contentVisibility = 'visible'; next = setTimeout(prepare, 120); } };
    const start = () => { next = setTimeout(prepare, 900); };
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
    return () => { eye.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('load', start); clearTimeout(idle); clearTimeout(next); };
  }, [path]);
  return null;
}
