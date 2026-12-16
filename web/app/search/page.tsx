import type { Metadata } from 'next';
import { getSettings } from '@/lib/api';
import { plainMeta } from '@/lib/seo';
import SearchView from './SearchView';

export const generateMetadata = async (): Promise<Metadata> => plainMeta('/search', 'Search Jewellery', 'Search earrings, necklaces, rings and bracelets at Dhiva.', await getSettings());
export default function Page() { return <SearchView />; }
