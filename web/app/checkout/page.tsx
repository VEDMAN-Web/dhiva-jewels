import type { Metadata } from 'next';
import { Band } from '@/components/sections';
import { getSettings } from '@/lib/api';
import CheckoutForm from './CheckoutForm';

export const metadata: Metadata = { title: 'Checkout | Dhiva', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function Checkout() {
  const s = await getSettings();
  return <><Band title="Bas ek minute" text="Tell us where to send it and how you want to pay." mood="emerald"><div className="stp"><b>Bag</b><i /><b>Address and payment</b><i /><span>Done</span></div></Band><CheckoutForm offerLabel={s.offer.label} cod={s.cod} returnsDays={s.returnsDays} /></>;
}
