'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { countOf, useBag, useToast } from '@/lib/bag';
import { media } from '@/lib/format';
import type { Link as To, Settings } from '@/lib/types';

const bagPath = <><path d="M5 8h14l1 12H4z" /><path d="M8.5 8a3.500 3.500 0 0 1 7 0" /></>;
const Svg = ({ children }: { children: React.ReactNode }) => <svg className="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{children}</svg>;

export function BagLink() {
  const n = countOf(useBag());
  return <Link className="ib bg2" href="/bag" aria-label={`Bag, ${n} pieces`}><Svg>{bagPath}</Svg>{n > 0 && <span key={n} className="ct b0">{n}</span>}</Link>;
}

export function Nav({ links }: { links: To[] }) {
  const path = usePathname();
  return <nav className="nv d" aria-label="Shop">{links.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? 'page' : undefined}>{l.label}</Link>)}</nav>;
}

/** Phone menu. A native dialog gives us focus handling and the Escape key for free. */
export function Menu({ items, more }: { items: { label: string; href: string; image?: string; note?: string }[]; more: To[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { ref.current?.close(); }, [path]);
  return (
    <>
      <button className="ib m" aria-label="Menu" style={{ marginLeft: -11 }} onClick={() => { setOpen(true); ref.current?.showModal(); }}><Svg><path d="M4 7h16M4 12h16M4 17h16" /></Svg></button>
      <dialog ref={ref} className="menu" aria-label="Menu" onClose={() => setOpen(false)}>
        {open && <div className="mn">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 64 }}>
            <button className="ib" aria-label="Close menu" style={{ marginLeft: -11 }} onClick={() => ref.current?.close()}><Svg><path d="m6 6 12 12M18 6 6 18" /></Svg></button>
            <Link className="lo foil" href="/" onClick={() => ref.current?.close()}>dhiva</Link>
            <Link className="ib" href="/search" aria-label="Search" style={{ marginRight: -11 }}><Svg><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></Svg></Link>
          </div>
          <nav aria-label="Menu"><ul>{items.map((x, i) => <li key={x.href}><Link href={x.href} style={{ animationDelay: `${i * 0.05}s` }}>{x.image && <span className="ar"><span><img src={media(x.image, 160)} alt="" width={40} height={50} /></span></span>}{x.label}{x.note && <small>{x.note}</small>}</Link></li>)}</ul></nav>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 16px', margin: '22px 0 24px', fontWeight: 500 }}>{more.map((l) => <Link key={l.href} href={l.href} style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>{l.label}</Link>)}</div>
        </div>}
      </dialog>
    </>
  );
}

export function TabBar() {
  const path = usePathname();
  const tab = (href: string, label: string, icon: React.ReactNode) => <Link href={href} aria-current={path === href ? 'page' : undefined}><Svg>{icon}</Svg>{label}</Link>;
  return (
    <nav className="tb glass" aria-label="Quick links">
      {tab('/', 'Home', <path d="M4 11 12 4l8 7v9H4z" />)}{tab('/jewellery', 'Shop', <path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z" />)}
      {tab('/saved', 'Saved', <path d="M12 20s-7.500-4.600-7.500-10.200A4.200 4.200 0 0 1 12 7.200a4.200 4.200 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z" />)}{tab('/bag', 'Bag', bagPath)}
    </nav>
  );
}

export function BagMessage({ offer }: { offer: Settings['offer'] }) {
  const t = useToast();
  const n = countOf(useBag());
  if (!t) return null;
  const left = (offer.count - (n % offer.count)) % offer.count;
  return (
    <div key={t.key} className={`ts ${t.key % 2 ? 'b' : ''}`} role="status">
      <span>{t.image && <img src={media(t.image.id, 160)} alt="" width={52} height={52} />}</span>
      <p>{t.name} is in your bag.{offer.on && (left ? ` Add ${left} more for the ₹${offer.price} box.` : ` That makes a full ₹${offer.price} box.`)}</p>
      <Link href="/bag">See bag</Link>
    </div>
  );
}
