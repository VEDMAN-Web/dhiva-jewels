import type { Metadata } from 'next';
import { getSettings } from '@/lib/api';
import { plainMeta } from '@/lib/seo';
import ThankYou from './ThankYou';

export const generateMetadata = async (): Promise<Metadata> => plainMeta('/thank-you', 'Order Placed', 'Your Dhiva order is placed. Keep your order number to track it.', await getSettings());
export default function Page() { return <ThankYou />; }
