'use client';
import { useSyncExternalStore } from 'react';
import type { Img } from './types';

type Bag = Record<string, number>;
type Toast = { key: number; name: string; image?: Img } | null;

function box<T>(key: string, empty: T) {
  let value = empty;
  let read = false;
  const listeners = new Set<() => void>();
  const load = () => {
    try { value = JSON.parse(localStorage.getItem(key) ?? 'null') ?? empty; } catch { value = empty; }
  };
  const tell = () => listeners.forEach((l) => l());
  return {
    get: () => { if (!read) { read = true; load(); } return value; },
    set: (next: T) => { value = next; try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* private mode: keep it for this visit */ } tell(); },
    subscribe: (l: () => void) => {
      listeners.add(l);
      const other = (e: StorageEvent) => { if (e.key === key) { load(); l(); } };
      addEventListener('storage', other);
      return () => { listeners.delete(l); removeEventListener('storage', other); };
    },
    empty,
  };
}

const bag = box<Bag>('dhiva-bag', {});
const saved = box<string[]>('dhiva-saved', []);

export const useBag = () => useSyncExternalStore(bag.subscribe, bag.get, () => bag.empty);
export const useSaved = () => useSyncExternalStore(saved.subscribe, saved.get, () => saved.empty);
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);
export const countOf = (b: Bag) => Object.values(b).reduce((a, n) => a + n, 0);
export const bagItems = (b: Bag) => Object.entries(b).map(([slug, qty]) => ({ slug, qty }));

export function setQty(slug: string, qty: number) {
  const { [slug]: _, ...rest } = bag.get();
  bag.set(qty > 0 ? { ...rest, [slug]: Math.min(qty, 20) } : rest);
}
export const emptyBag = () => bag.set({});
export const toggleSaved = (slug: string) => { const s = saved.get(); saved.set(s.includes(slug) ? s.filter((x) => x !== slug) : [slug, ...s]); };

let toast: Toast = null;
const toastListeners = new Set<() => void>();
export const useToast = () => useSyncExternalStore((l) => { toastListeners.add(l); return () => toastListeners.delete(l); }, () => toast, () => null);

export function addToBag(items: { slug: string; name: string; image?: Img }[], label?: string) {
  const b = { ...bag.get() };
  for (const i of items) b[i.slug] = Math.min((b[i.slug] ?? 0) + 1, 20);
  bag.set(b);
  toast = { key: (toast?.key ?? 0) + 1, name: label ?? items[0].name, image: items[0].image };
  toastListeners.forEach((l) => l());
}
