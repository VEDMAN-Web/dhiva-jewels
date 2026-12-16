'use client';
import { useEffect, useState } from 'react';
import OrderView from '@/components/OrderView';
import { Star } from '@/components/ui';
import { send } from '@/lib/send';
import type { Order } from '@/lib/types';

export default function ThankYou() {
  const [order, setOrder] = useState<Order>();
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const key = sessionStorage.getItem('dhiva-order');
    if (!key) { setMissing(true); return; }
    send<Order>('/orders/track', JSON.parse(key)).then((r) => (r.data ? setOrder(r.data) : setMissing(true)));
  }, []);
  return (
    <>
      <section className="pb">
        <div className="okc">{Array.from({ length: 10 }, (_, i) => <Star key={i} className="fy" size={14 + (i % 3) * 6} style={{ '--a': `${Math.round(Math.cos(i * 0.63) * 150)}px`, '--b': `${Math.round(Math.sin(i * 0.63) * 105)}px`, animationDelay: `${0.7 + (i % 4) * 0.08}s` } as React.CSSProperties} />)}<span className="ar"><span><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#E9C673" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg></span></span></div>
        <h1 className="foil">Ho gaya. Ab chamko.</h1>
        <p className="jc" role="status">{order ? `Your order ${order.number} is placed. Keep this number to track it.` : missing ? 'To see an order, open Track order with your order number and phone number.' : 'Opening your order'}</p>
      </section>
      {order && <OrderView o={order} />}
    </>
  );
}
