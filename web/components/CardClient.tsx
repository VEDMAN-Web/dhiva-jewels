'use client';
import type { Product } from '@/lib/types';
import { Card } from './ui';

/** Product cards for pages that only the browser can fill: search and saved. */
export default function CardClient({ items }: { items: Product[] }) { return <div className="g5 gr">{items.map((p) => <div key={p.slug} className="cell"><Card p={p} /></div>)}</div>; }
