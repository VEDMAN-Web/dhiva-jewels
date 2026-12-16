'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import CardClient from '@/components/CardClient';
import { useReady, useSaved } from '@/lib/bag';
import type { Product } from '@/lib/types';

export default function SavedView() {
  const saved = useSaved();
  const ready = useReady();
  const [all, setAll] = useState<Product[]>([]);
  const key = saved.join(',');
  useEffect(() => {
    if (key) fetch(`/backend/products?ids=${encodeURIComponent(key)}`).then((r) => r.json()).then(setAll, () => {});
  }, [key]);
  if (ready && !saved.length) return <section className="w em" style={{ paddingBottom: 110 }}><h2>Nothing saved yet</h2><p>Tap the heart on any piece and it will wait for you here.</p><Link className="bk" href="/jewellery">Find something to love</Link></section>;
  return <section className="w" style={{ paddingTop: 44, paddingBottom: 76, minHeight: 420 }}><CardClient items={all.filter((p) => saved.includes(p.slug))} /></section>;
}
