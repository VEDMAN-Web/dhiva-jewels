'use client';
import { useState, type FormEvent } from 'react';
import { send, type Failure } from '@/lib/send';

const value = (f: FormData, k: string) => String(f.get(k) ?? '');

export function SignupForm({ button }: { button: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [fail, setFail] = useState<Failure>();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setState('busy'); setFail(undefined);
    const r = await send('/subscribe', { phone: value(new FormData(e.currentTarget), 'phone'), source: location.pathname });
    setFail(r.fail); setState(r.fail ? 'idle' : 'done');
  };
  return (
    <div className="rv">
      <form className="fm" onSubmit={submit} noValidate>
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="WhatsApp number" aria-label="WhatsApp number" aria-invalid={!!fail} />
        <button className="bt" disabled={state !== 'idle'}>{state === 'done' ? 'You are in' : button}</button>
      </form>
      <p role="status" style={{ color: '#FFE9B0' }}>{fail ? fail.fields?.phone ?? fail.error : state === 'done' ? 'Done. We will message you when new pieces land.' : ''}</p>
    </div>
  );
}

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [fail, setFail] = useState<Failure>();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setState('busy'); setFail(undefined);
    const f = new FormData(e.currentTarget);
    const r = await send('/messages', { phone: value(f, 'phone'), orderNumber: value(f, 'order'), text: value(f, 'text') });
    setFail(r.fail); setState(r.fail ? 'idle' : 'done');
  };
  if (state === 'done') return <p role="status" style={{ fontWeight: 600 }}>We have your message. We will reply on WhatsApp.</p>;
  const err = (k: string) => fail?.fields?.[k] && <span className="err">{fail.fields[k]}</span>;
  return (
    <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 14, marginTop: 16 }}>
      <label>Your phone number<input name="phone" type="tel" autoComplete="tel" aria-invalid={!!fail?.fields?.phone} />{err('phone')}</label>
      <label>Order number, if you have one<input name="order" placeholder="DH-1042" /></label>
      <label>What happened?<textarea name="text" style={{ marginTop: 6 }} aria-invalid={!!fail?.fields?.text} />{err('text')}</label>
      {fail && !fail.fields && <p className="note" role="alert">{fail.error}</p>}
      <button className="bt full" disabled={state === 'busy'}>{state === 'busy' ? 'Sending' : 'Send message'}</button>
    </form>
  );
}
