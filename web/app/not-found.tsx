import type { Metadata } from 'next';
import Link from 'next/link';
import { Cards, Heading } from '@/components/ui';
import { getProducts } from '@/lib/api';

export const metadata: Metadata = { title: 'Page not found | Dhiva', robots: { index: false } };
export default async function NotFound() {
  const items = (await getProducts()).filter((p) => p.stock > 0).slice(0, 5);
  return <><section className="w em" style={{ paddingTop: 90 }}><h1 style={{ fontSize: 56, marginBottom: 10 }}>Yeh page kho gaya</h1><p>This page has moved or never existed. The jewellery is still here.</p><Link className="bk" href="/jewellery">See all jewellery</Link></section><section className="w" style={{ paddingBottom: 76 }}><Heading title="Try these" /><Cards items={items} /></section></>;
}
