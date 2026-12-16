import type { Metadata } from 'next';
import { getSettings } from '@/lib/api';
import { plainMeta } from '@/lib/seo';
import { Band } from '@/components/sections';
import SavedView from './SavedView';

export const generateMetadata = async (): Promise<Metadata> => plainMeta('/saved', 'Saved Pieces', 'Every piece you have hearted, in one place.', await getSettings());
export default function Page() { return <><Band title="Dil aa gaya?" text="Everything you have hearted, in one place. Tap the heart again to let a piece go." mood="emerald" /><SavedView /></>; }
