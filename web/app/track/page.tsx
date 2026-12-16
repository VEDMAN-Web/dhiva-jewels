import type { Metadata } from 'next';
import { Band } from '@/components/sections';
import TrackForm from './TrackForm';

export const metadata: Metadata = { title: 'Track your order | Dhiva', robots: { index: false } };
export default function Page() { return <><Band title="Track your order" hook="Mera box kahan hai?" text="Use your order number and the phone number you ordered with." mood="emerald" /><TrackForm /></>; }
