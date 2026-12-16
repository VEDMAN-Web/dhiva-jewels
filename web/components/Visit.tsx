'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Tells the store which page was opened, for the visitor numbers in admin. No cookies. The preview inside admin is not counted. */
export default function Visit() {
  const path = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (window.self !== window.top) return;
    const tag = first.current && new URLSearchParams(location.search).get('utm_source');
    const from = !first.current ? '' : tag ? `tag:${tag}` : document.referrer.startsWith(location.origin) ? '' : document.referrer;
    first.current = false;
    navigator.sendBeacon?.('/backend/visit', new Blob([JSON.stringify({ path, from: from.slice(0, 300) })], { type: 'application/json' }));
  }, [path]);
  return null;
}
