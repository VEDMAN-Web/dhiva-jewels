'use client';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { addToBag, toggleSaved, useSaved } from '@/lib/bag';
import { fly } from '@/lib/fly';
import type { Img } from '@/lib/types';

type Item = { slug: string; name: string; image?: Img };
const Plus = () => <svg className="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" /></svg>;
const Tick = () => <svg className="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>;

function useAdd(item: Item) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const add = (e: MouseEvent<HTMLElement>) => { fly(e.currentTarget.closest('.pc, .pd')?.querySelector('.q, .fr'), item.image?.id); addToBag([item]); setDone(true); clearTimeout(timer.current); timer.current = setTimeout(() => setDone(false), 2500); };
  return { done, add };
}

export function AddButton({ item }: { item: Item }) {
  const { done, add } = useAdd(item);
  return <button className={`ib ad ${done ? 'ok' : ''}`} aria-label={`Add ${item.name} to bag`} onClick={add}><span className="n0"><Plus /></span><span className="y"><Tick /></span></button>;
}

export function SaveButton({ slug, name }: { slug: string; name: string }) {
  const on = useSaved().includes(slug);
  return <button className={`ib ht ${on ? 'on' : ''}`} aria-pressed={on} aria-label={`Save ${name}`} onClick={() => toggleSaved(slug)}><svg className="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" /></svg></button>;
}

export function BigAdd({ item }: { item: Item }) {
  const { done, add } = useAdd(item);
  return <button className="bt" onClick={add}>{done ? 'Added to bag' : 'Add to bag'}</button>;
}
export const BuyNow = ({ item }: { item: Item }) => <button className="ob" onClick={() => { addToBag([item]); location.href = '/checkout'; }}>Buy now</button>;
