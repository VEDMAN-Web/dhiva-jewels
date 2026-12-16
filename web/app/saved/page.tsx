import type { Metadata } from 'next';
import { Band } from '@/components/sections';
import SavedView from './SavedView';

export const metadata: Metadata = { title: 'Saved pieces | Dhiva', robots: { index: false } };
export default function Page() { return <><Band title="Dil aa gaya?" text="Everything you have hearted, in one place. Tap the heart again to let a piece go." mood="emerald" /><SavedView /></>; }
