'use client';
import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { bagItems, emptyBag, useBag, useReady } from '@/lib/bag';
import { media, rupees } from '@/lib/format';
import { useQuote } from '@/lib/quote';
import { send, type Failure } from '@/lib/send';

const states = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
const fields = [
  ['name', 'Full name', 'text', 'name', ''], ['phone', 'Phone number', 'tel', 'tel', ''], ['house', 'House number and street', 'text', 'street-address', 'a'],
  ['landmark', 'Landmark, if there is one', 'text', 'off', 'a'], ['pincode', 'Pincode', 'text', 'postal-code', ''], ['city', 'City', 'text', 'address-level2', ''],
] as const;

export default function CheckoutForm({ offerLabel, cod, returnsDays }: { offerLabel: string; cod: boolean; returnsDays: number }) {
  const bag = useBag();
  const ready = useReady();
  const { quote: q, empty } = useQuote();
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<Failure>();
  const form = useRef<HTMLFormElement>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setFail(undefined);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const { note, ...customer } = f;
    const { data, fail: bad } = await send<{ number: string; total: number }>('/orders', { items: bagItems(bag), customer, note, method: 'cod' });
    if (data) {
      sessionStorage.setItem('dhiva-order', JSON.stringify({ number: data.number, phone: f.phone }));
      emptyBag();
      location.replace('/thank-you');
      return;
    }
    setBusy(false); setFail(bad);
    const first = Object.keys(bad?.fields ?? {})[0]?.replace('customer.', '');
    if (first) (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  };
  if (ready && empty && !busy) return <section className="w em"><h2>Bag khaali hai</h2><p>Add a piece first, then come back here.</p><Link className="bk" href="/jewellery">Shop new in</Link></section>;
  const err = (k: string) => fail?.fields?.[`customer.${k}`];
  return (
    <form ref={form} className="w two" style={{ paddingBottom: 76 }} onSubmit={submit} noValidate>
      <div style={{ display: 'grid', gap: 26 }}>
        <div className="pn"><h2>Where should it go?</h2><div className="f2">
          {fields.map(([k, label, type, auto, cls]) => <label key={k} className={cls}>{label}<input name={k} type={type} autoComplete={auto} inputMode={k === 'pincode' ? 'numeric' : undefined} maxLength={k === 'pincode' ? 6 : undefined} aria-invalid={!!err(k)} />{err(k) && <span className="err">{err(k)}</span>}</label>)}
          <label className="a">State<select name="state" defaultValue="" autoComplete="address-level1" style={{ marginTop: 6 }} aria-invalid={!!err('state')}><option value="" disabled>Choose your state</option>{states.map((s) => <option key={s}>{s}</option>)}</select>{err('state') && <span className="err">{err('state')}</span>}</label>
        </div></div>
        <div className="pn"><h2>How will you pay?</h2><div className="ra" role="radiogroup" aria-label="Payment">{cod ? <button type="button" role="radio" aria-checked="true"><i /><span><b style={{ fontWeight: 600 }}>Cash on delivery</b><small>Pay when the box is in your hands.</small></span></button> : <p className="note">Payments are being set up. Please check back soon.</p>}</div></div>
        <div className="pn"><h2>Is it a gift?</h2><label>Write a note for the box<textarea name="note" maxLength={500} style={{ marginTop: 6 }} placeholder="Happy birthday, jaan. Ab party do." /></label></div>
      </div>
      <aside className="pn st"><h2>Your order</h2>
        {!q ? <p role="status" style={{ minHeight: 240 }}>Counting your bag</p> : <>
          {q.items.map((t) => <div key={t.slug} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '8px 0' }}><span style={{ width: 60, height: 60, borderRadius: 12, overflow: 'hidden', flex: 'none' }}><img src={media(t.image.id, 160)} alt="" width={60} height={60} /></span><span style={{ flex: 1 }}>{t.name}{t.qty > 1 && ` × ${t.qty}`}</span><span>{rupees(t.price * t.qty)}</span></div>)}
          <div className="ln" style={{ marginTop: 8 }}><span>{q.count} {q.count === 1 ? 'piece' : 'pieces'}</span><span>{rupees(q.subtotal)}</span></div>
          {q.discount > 0 && <div className="ln s"><span>{offerLabel}</span><span>{rupees(-q.discount)}</span></div>}
          <div className="ln"><span>Delivery</span><span>{q.delivery ? rupees(q.delivery) : 'Free'}</span></div>
          <div className="ln t"><span>You pay</span><span>{rupees(q.total)}</span></div>
          {fail && <p className="note" role="alert" style={{ marginTop: 14 }}>{fail.error}</p>}
          <button className="bt full" style={{ marginTop: 18 }} disabled={busy || !cod}>{busy ? 'Placing your order' : `Place order for ${rupees(q.total)}`}</button>
          <p className="j" lang="en-GB" style={{ fontSize: 14.5, color: 'var(--soft)', marginTop: 16 }}>By placing the order you agree to our <Link href="/terms-and-conditions" style={{ textDecoration: 'underline' }}>terms</Link> and <Link href="/privacy-policy" style={{ textDecoration: 'underline' }}>privacy policy</Link>.{returnsDays > 0 && ` You can return any piece within ${returnsDays} days.`}</p></>}
      </aside>
    </form>
  );
}
