'use client';
import { useState, type FormEvent } from 'react';
import OrderView from '@/components/OrderView';
import { send, type Failure } from '@/lib/send';
import type { Order } from '@/lib/types';

export default function TrackForm() {
  const [order, setOrder] = useState<Order>();
  const [fail, setFail] = useState<Failure>();
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setFail(undefined);
    const r = await send<Order>('/orders/track', Object.fromEntries(new FormData(e.currentTarget)));
    setBusy(false); setFail(r.fail); if (r.data) setOrder(r.data);
  };
  if (order) return <OrderView o={order} />;
  return (
    <section className="w" style={{ maxWidth: 520, paddingTop: 44, paddingBottom: 84 }}><form className="pn" style={{ display: 'grid', gap: 14 }} onSubmit={submit} noValidate>
      <label>Order number<input name="number" placeholder="DH-1042" autoCapitalize="characters" /></label>
      <label>Phone number<input name="phone" type="tel" autoComplete="tel" aria-invalid={!!fail?.fields?.phone} />{fail?.fields?.phone && <span className="err">{fail.fields.phone}</span>}</label>
      {fail && !fail.fields && <p className="note" role="alert">{fail.error}</p>}
      <button className="bt full" disabled={busy}>{busy ? 'Looking' : 'Find my order'}</button>
    </form></section>
  );
}
