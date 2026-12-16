import type { Metadata } from 'next';
import { plainMeta } from '@/lib/seo';
import { Band } from '@/components/sections';
import { Cards, Heading } from '@/components/ui';
import { getProducts, getSettings } from '@/lib/api';
import { rupees } from '@/lib/format';
import BagView from './BagView';

export const generateMetadata = async (): Promise<Metadata> => plainMeta('/bag', 'Your Bag', 'The pieces you picked are waiting. Check your bag and place your order.', await getSettings());
export const dynamic = 'force-dynamic';

export default async function Bag() {
  const s = await getSettings();
  const small = (await getProducts()).filter((p) => p.stock > 0).sort((a, b) => a.price - b.price).slice(0, 5);
  return <><Band title="Tumhara bag" text={s.offer.on ? `Any ${s.offer.count} pieces make a box. A box is always ${rupees(s.offer.price)}.` : undefined} /><BagView settings={{ offer: s.offer, cod: s.cod, giftBox: s.giftBox, returnsDays: s.returnsDays }} />{small.length > 0 && <section className="dr"><div className="w"><Heading title="Ek aur?" text="Small pieces that finish the look." foil /><Cards items={small} /></div></section>}</>;
}
