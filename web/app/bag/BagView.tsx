'use client';
import Link from 'next/link';
import { setQty, useReady } from '@/lib/bag';
import { media, rupees } from '@/lib/format';
import { useQuote } from '@/lib/quote';
import type { Settings } from '@/lib/types';

export default function BagView({ settings: s }: { settings: Pick<Settings, 'offer' | 'cod' | 'giftBox' | 'returnsDays'> }) {
  const { quote: q, empty, error, fresh } = useQuote();
  const ready = useReady();
  if (ready && empty) return <section className="w em"><h2>Bag khaali hai</h2><p>Your next favourite earrings are waiting. Start with the new pieces.</p><Link className="bk" href="/jewellery">Shop new in</Link></section>;
  if (!q) return <section className="w em" style={{ minHeight: 360 }}><p role="status">{error ?? 'Opening your bag'}</p></section>;
  const { offer } = s;
  const filled = q.toNext ? (offer.count - q.toNext) / offer.count : 1;
  const tooMany = q.items.filter((i) => i.qty > i.stock);
  const promises = [s.cod && 'Cash on delivery is available.', s.giftBox && 'Every order comes in a gift box.', s.returnsDays > 0 && `You have ${s.returnsDays} days to return it.`].filter(Boolean).join(' ');
  return (
    <section className="w two" style={{ paddingBottom: 76 }} aria-busy={!fresh}>
      <div>
        {offer.on && <div className="pn" style={{ padding: '20px 22px', marginBottom: 8 }}><p style={{ fontWeight: 600 }} role="status">{q.toNext ? `Add ${q.toNext} more to fill your box and pay ${rupees(offer.price)} for ${offer.count}.` : `Your box is full. ${offer.label} is applied.`}</p><div className="pg"><i style={{ width: `${filled * 100}%` }} /></div></div>}
        {error && <p className="note" role="alert">{error}</p>}
        {q.items.map((t) => (
          <article className="it" key={t.slug}>
            <Link className="q" href={`/product/${t.slug}`}><img src={media(t.image.id, 320)} alt="" width={104} height={104} /></Link>
            <div><h3>{t.name}</h3><p>{t.hook}</p>
              <div className="qt"><button aria-label={`One less ${t.name}`} onClick={() => setQty(t.slug, t.qty - 1)}>−</button><b>{t.qty}</b><button aria-label={`One more ${t.name}`} disabled={t.qty >= t.stock} onClick={() => setQty(t.slug, t.qty + 1)}>+</button></div>
              <button className="rm" onClick={() => setQty(t.slug, 0)}>Remove</button>
              {t.qty > t.stock && <span className="err">{t.stock ? `Only ${t.stock} left` : 'Sold out'}</span>}
            </div>
            <b style={{ fontWeight: 600 }}>{rupees(t.price * t.qty)}</b>
          </article>
        ))}
      </div>
      <aside className="pn st">
        <h2>Total</h2>
        <div className="ln"><span>{q.count} {q.count === 1 ? 'piece' : 'pieces'}</span><span>{rupees(q.subtotal)}</span></div>
        {q.discount > 0 && <div className="ln s"><span>{offer.label}</span><span>{rupees(-q.discount)}</span></div>}
        <div className="ln"><span>Delivery</span><span>{q.delivery ? rupees(q.delivery) : 'Free'}</span></div>
        <div className="ln t"><span>You pay</span><span>{rupees(q.total)}</span></div>
        {tooMany.length ? <p className="note" style={{ marginTop: 18 }}>Please fix the pieces marked in red first.</p> : <Link className="bt full" style={{ marginTop: 18 }} href="/checkout">Go to checkout</Link>}
        {promises && <p className="j" lang="en-GB" style={{ fontSize: 14.5, color: 'var(--soft)', marginTop: 16 }}>{promises}</p>}
      </aside>
    </section>
  );
}
