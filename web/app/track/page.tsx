import type { Metadata } from 'next';
import { getSettings } from '@/lib/api';
import { plainMeta } from '@/lib/seo';
import { Band } from '@/components/sections';
import TrackForm from './TrackForm';

export const generateMetadata = async (): Promise<Metadata> => plainMeta('/track', 'Track Your Order', 'See where your Dhiva order is. You need your order number and the phone number you ordered with.', await getSettings());
export default function Page() { return <><Band title="Track your order" hook="Mera box kahan hai?" text="Use your order number and the phone number you ordered with." mood="emerald" /><TrackForm /></>; }
