import { media } from './format';

/** A small copy of the photo flies from `from` into the bag at the top. */
export function fly(from?: Element | null, id?: string) {
  const bag = document.querySelector('.bg2');
  if (!from || !bag || !id || document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dot = Object.assign(document.createElement('img'), { className: 'fly', src: media(id, 160), alt: '' });
  document.body.append(dot);
  const unit = dot.getBoundingClientRect().width / 64; // the page is drawn smaller than 100%, so screen sizes are turned back into page sizes
  const at = (e: Element) => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2) / unit - 32, (r.top + r.height / 2) / unit - 32]; };
  const [x, y] = at(from);
  const [bx, by] = at(bag);
  dot.animate([
    { translate: `${x}px ${y}px`, scale: 1.9, opacity: 0.4 },
    { translate: `${x + (bx - x) * 0.35}px ${Math.max(10, Math.min(y, by) + Math.abs(y - by) * 0.18)}px`, scale: 1.25, opacity: 1, offset: 0.45 },
    { translate: `${bx}px ${by}px`, scale: 0.25, opacity: 0.7 },
  ], { duration: 800, easing: 'cubic-bezier(.45, 0, .3, 1)' }).onfinish = () => {
    dot.remove();
    bag.animate([{ scale: 1 }, { scale: 1.28 }, { scale: 1 }], { duration: 360, easing: 'ease-out' });
  };
}
