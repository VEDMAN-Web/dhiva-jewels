'use client';
import { useState, type ReactNode } from 'react';

/** Cards are made on the server. This only changes their order and how many show, so all of them stay in the page for Google. */
export default function Grid({ cards, prices, step = 20 }: { cards: ReactNode[]; prices: number[]; step?: number }) {
  const [sort, setSort] = useState('new');
  const [show, setShow] = useState(step);
  const order = cards.map((_, i) => i);
  if (sort !== 'new') order.sort((a, b) => (sort === 'low' ? prices[a] - prices[b] : prices[b] - prices[a]));
  return (
    <>
      <div className="fl" style={{ paddingTop: 0 }}>
        <p style={{ fontSize: 15, color: 'var(--soft)' }}>{cards.length} pieces</p>
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="new">New first</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select>
      </div>
      <div className="g5 sg2 gr">{order.map((i, at) => <div key={i} style={at >= step ? { animationDelay: `${(at - step) * 60}ms` } : undefined} className={at >= show ? 'more-hidden' : at >= step ? 'cell late' : 'cell'}>{cards[i]}</div>)}</div>
      {cards.length > show && <div style={{ textAlign: 'center', paddingTop: 34 }}><button className="ob" onClick={() => setShow(1e6)}>Show {cards.length - show} more</button></div>}
    </>
  );
}
