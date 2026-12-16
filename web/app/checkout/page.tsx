import type { Metadata } from 'next';
import { plainMeta } from '@/lib/seo';
import { Band } from '@/components/sections';
import { getSettings } from '@/lib/api';
import CheckoutForm from './CheckoutForm';

export const generateMetadata = async (): Promise<Metadata> => plainMeta('/checkout', 'Checkout', 'Tell us where to send your jewellery and place your order.', await getSettings());
export const dynamic = 'force-dynamic';

export default async function Checkout() {
  const s = await getSettings();
  return <><Band title="Bas ek minute" text="Tell us where to send it and how you want to pay." mood="emerald"><div className="stp"><b>Bag</b><i /><b>Address and payment</b><i /><span>Done</span></div></Band><CheckoutForm offerLabel={s.offer.label} cod={s.cod} returnsDays={s.returnsDays} /></>;
}
