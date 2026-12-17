'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Which parts of a page enter as you scroll to them, and how. The movements are in styles/motion.css. */
const parts: [string, string][] = [
  ['.tt > *, .sg h2, .sg p, .sg form, .em > *, .sv > div:not(.x) > *, .bx .rv:first-child > *', 'head'],
  ['.ca > a, .sv .x > a, .pk > button, .bigpk > button', 'pop'],
  ['.g5 > *', 'card'],
  ['.vb > a, .nb, .pn, .off, .fg > *', 'rise'],
  ['.sv > .ar, .st2 > :first-child', 'left'],
  ['.st2 > :last-child', 'right'],
  ['.sl > *', 'drop'],
  ['.g3b > *', 'swing'],
  ['.fx > *', 'flip'],
  ['main details', 'slide'],
  ['.art .bp, .prose > h2', 'soft'],
];

export default function Motion() {
  const path = usePathname();
  const last = useRef(path);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const moved = last.current !== path;
    last.current = path;
    bar.current!.hidden = true;
    if (document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (moved) for (const part of [...document.querySelectorAll('main > section, main > nav, main > div, main > article')].slice(0, 3)) part.animate([{ opacity: 0, translate: '0 22px' }, {}], { duration: 480, easing: 'cubic-bezier(.2, .8, .2, 1)' });

    const met = new WeakSet<Element>();
    const show = (e: HTMLElement) => { eye.unobserve(e); delete e.dataset.in; delete e.dataset.on; };
    const eye = new IntersectionObserver((list) => {
      const turns = new Map<Element | null, number>(); // pieces of the same group follow each other
      for (const { target, isIntersecting, boundingClientRect } of list) {
        const e = target as HTMLElement;
        if (!isIntersecting) { if (!met.has(e)) { met.add(e); e.dataset.in = kind.get(e)!; } continue; }
        // Already on screen when the page opened, or reached by scrolling back up: nothing to hide.
        if (!e.dataset.in || boundingClientRect.top < 0) { show(e); continue; }
        eye.unobserve(e);
        const turn = turns.get(e.parentElement) ?? 0;
        turns.set(e.parentElement, turn + 1);
        e.style.setProperty('--n', String(Math.min(turn, 8)));
        e.dataset.on = '';
        e.addEventListener('animationend', function end(a) { if (a.target === e) { e.removeEventListener('animationend', end); show(e); } });
      }
    }, { rootMargin: '0px 0px -7% 0px' });
    const kind = new Map<Element, string>();
    for (const [where, how] of parts) document.querySelectorAll(where).forEach((e) => { if (!kind.has(e)) { kind.set(e, how); eye.observe(e); } });
    return () => { eye.disconnect(); kind.forEach((_, e) => { delete (e as HTMLElement).dataset.in; }); };
  }, [path]);

  // A gold line at the top answers the tap at once, while the next page is on its way.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tap = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a');
      if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin || a.pathname === location.pathname) return;
      bar.current!.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => { if (bar.current) bar.current.hidden = true; }, 8000);
    };
    document.addEventListener('click', tap, true);
    return () => { document.removeEventListener('click', tap, true); clearTimeout(timer); };
  }, []);
  return <div ref={bar} className="go1" hidden aria-hidden="true" />;
}
