import type { Metadata } from 'next';
import SearchView from './SearchView';

export const metadata: Metadata = { title: 'Search | Dhiva', robots: { index: false } };
export default function Page() { return <SearchView />; }
