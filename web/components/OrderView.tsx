import Link from 'next/link';
import { media, rupees } from '@/lib/format';
import type { Order } from '@/lib/types';
import { Icon } from './ui';

const steps = [['placed', 'check', 'Order placed', 'We have your order.'], ['packed', 'box', 'Packed', 'In its gift box.'], ['shipped', 'truck', 'On the way', 'It has left us.'], ['delivered', 'home', 'With you', 'Time to show it off.']];

export default function OrderView({ o }: { o: Order }) {
  const at = steps.findIndex(([k]) => k === o.status);
  const stopped = o.status === 'cancelled' ? 'This order was cancelled.' : o.status === 'returned' ? 'This order was returned.' : null;
  return (
    <>
      <section className="w" style={{ paddingTop: 48 }}><div className="pn">
        <h2 style={{ textAlign: 'center' }}>{stopped ?? 'Where is my box?'}</h2>
        {!stopped && <ul className="tl" style={{ '--at': Math.max(0, at) } as React.CSSProperties}>{steps.map(([k, icon, t, d], i) => <li key={k} className={i <= at ? 'dn' : ''} aria-current={i === at ? 'step' : undefined}><i><Icon name={icon} /></i><b>{t}</b><small>{d}</small></li>)}</ul>}
        {o.tracking?.url && <p style={{ textAlign: 'center', marginTop: 20 }}><a className="ob" href={o.tracking.url} rel="noopener" target="_blank">Track with {o.tracking.courier || 'the courier'}</a></p>}
      </div></section>
      <section className="w two" style={{ paddingBottom: 76 }}>
        <div className="pn"><h2>In this box</h2>{o.items.map((t) => <div key={t.slug} style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '9px 0' }}><span style={{ width: 66, height: 66, borderRadius: 12, overflow: 'hidden', flex: 'none' }}>{t.image && <img src={media(t.image.id, 160)} alt="" width={66} height={66} />}</span><b style={{ flex: 1, fontWeight: 600 }}>{t.name}{t.qty > 1 && ` × ${t.qty}`}</b><span>{rupees(t.price * t.qty)}</span></div>)}</div>
        <div className="pn"><h2>Payment</h2><div className="ln"><span>Pieces</span><span>{rupees(o.subtotal)}</span></div>{o.discount > 0 && <div className="ln s"><span>Box saving</span><span>{rupees(-o.discount)}</span></div>}<div className="ln"><span>Delivery</span><span>{o.delivery ? rupees(o.delivery) : 'Free'}</span></div><div className="ln t"><span>{o.payment.paid ? 'Paid' : 'Pay on delivery'}</span><span>{rupees(o.total)}</span></div><Link className="ob" style={{ width: '100%', marginTop: 18 }} href="/help">Get help with this order</Link></div>
      </section>
    </>
  );
}
