'use client';
import { useEffect, useState } from 'react';
import { bagItems, setQty, useBag } from './bag';
import { send } from './send';
import type { Quote } from './types';

/** Prices always come from the server. The bag in the browser only knows what and how many. */
export function useQuote() {
  const bag = useBag();
  const key = JSON.stringify(bag);
  const [state, setState] = useState<{ key: string; quote?: Quote; error?: string }>({ key: '' });
  useEffect(() => {
    let live = true;
    const items = bagItems(JSON.parse(key));
    if (!items.length) { setState({ key }); return; }
    send<Quote>('/quote', { items }).then(({ data, fail }) => {
      if (!live) return;
      if (data) for (const i of items) if (!data.items.some((q) => q.slug === i.slug)) setQty(i.slug, 0);
      setState((old) => ({ key, quote: data ?? old.quote, error: fail?.error }));
    });
    return () => { live = false; };
  }, [key]);
  return { ...state, empty: key === '{}', fresh: state.key === key };
}
