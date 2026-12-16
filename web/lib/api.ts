import 'server-only';
import { cache } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Collection, Page, PageRef, Post, Product, Settings } from './types';

const base = process.env.API_URL ?? 'http://localhost:4000';

// Pages are kept ready-made until the API says something changed (see app/api/revalidate).
async function get<T>(path: string, tags: string[]): Promise<T | null> {
  const r = await fetch(base + path, { next: { tags, revalidate: 86400 }, cache: 'force-cache' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`API ${r.status} for ${path}`);
  return r.json();
}

export const getSettings = cache(async () => (await get<Settings>('/settings', ['settings']))!);
export const getPages = cache(async () => (await get<PageRef[]>('/pages', ['pages'])) ?? []);
export const getPage = cache((key: string) => get<Page>(`/pages/${key}`, ['pages', `page:${key}`]));
export const getProducts = cache(async () => (await get<Product[]>('/products', ['products'])) ?? []);
export const getCollections = cache(async () => (await get<Collection[]>('/collections', ['collections', 'products'])) ?? []);
export const getCollection = cache((slug: string) => get<Collection>(`/collections/${encodeURIComponent(slug)}`, ['collections', `collection:${slug}`]));
export const getCollectionProducts = cache((slug: string) => get<Product[]>(`/products?collection=${encodeURIComponent(slug)}`, ['products', 'collections']));
export const getProduct = cache((slug: string) => get<Product>(`/products/${encodeURIComponent(slug)}`, ['products', `product:${slug}`]));
export const getPosts = cache(async () => (await get<Post[]>('/posts', ['posts'])) ?? []);
export const getPost = cache((slug: string) => get<Post>(`/posts/${encodeURIComponent(slug)}`, ['posts', `post:${slug}`]));

export async function pick(slugs: string[]) {
  const all = new Map((await getProducts()).map((p) => [p.slug, p]));
  return slugs.flatMap((s) => all.get(s) ?? []);
}

// Old addresses send people and Google to the new one; anything else is "not found".
export async function movedOrMissing(path: string): Promise<never> {
  const list = (await get<{ from: string; to: string }[]>('/redirects', ['redirects'])) ?? [];
  const hit = list.find((r) => r.from === path);
  if (hit) permanentRedirect(hit.to);
  notFound();
}
