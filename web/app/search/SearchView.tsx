'use client';
import { useEffect, useState } from 'react';
import CardClient from '@/components/CardClient';
import type { Product } from '@/lib/types';

const ideas = ['Pearl', 'Heart', 'Coin', 'Silver', 'Bangle', 'Ring'];
export default function SearchView() {
  const [q, setQ] = useState('');
  const [found, setFound] = useState<Product[]>();
  useEffect(() => {
    const stop = new AbortController();
    const t = setTimeout(() => {
      fetch(`/backend/products?limit=40&q=${encodeURIComponent(q.trim())}`, { signal: stop.signal }).then((r) => r.json()).then(setFound, () => {});
    }, q ? 250 : 0);
    return () => { clearTimeout(t); stop.abort(); };
  }, [q]);
  return (
    <>
      <section className="pb"><h1 className="foil">Kya dhoondh rahi ho?</h1>
        <div className="sb"><svg className="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.500 4.500" /></svg><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try pearl, heart or ring" aria-label="Search jewellery" /></div>
        <div className="ch wr" style={{ justifyContent: 'center', marginTop: 18 }}>{ideas.map((i) => <button key={i} aria-pressed={q.toLowerCase() === i.toLowerCase()} onClick={() => setQ(i)}>{i}</button>)}</div>
      </section>
      <section className="w" style={{ paddingTop: 34, paddingBottom: 76, minHeight: 420 }}>
        <p aria-live="polite" style={{ marginBottom: 18, color: 'var(--soft)' }}>{found ? `${found.length} ${found.length === 1 ? 'piece' : 'pieces'}${q.trim() ? ` for “${q.trim()}”` : ''}` : 'Looking'}</p>
        {found && (found.length ? <CardClient items={found} /> : <div className="em"><h2>Yeh toh nahi mila</h2><p>Try a shorter word such as ring, pearl or gold, or tap one of the ideas above.</p></div>)}
      </section>
    </>
  );
}
