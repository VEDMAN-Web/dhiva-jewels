import type { Metadata } from 'next';
import ThankYou from './ThankYou';

export const metadata: Metadata = { title: 'Order placed | Dhiva', robots: { index: false } };
export default function Page() { return <ThankYou />; }
