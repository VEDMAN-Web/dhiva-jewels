import { revalidateTag } from 'next/cache';
import { timingSafeEqual } from 'node:crypto';

// The API calls this after every change in admin, so only the changed pages are rebuilt.
export async function POST(req: Request) {
  const secret = Buffer.from(`Bearer ${process.env.REVALIDATE_SECRET ?? (process.env.NODE_ENV === 'production' ? '' : 'dev-secret')}`);
  const given = Buffer.from(req.headers.get('authorization') ?? '');
  if (secret.length < 12 || given.length !== secret.length || !timingSafeEqual(given, secret)) return Response.json({ error: 'Not allowed' }, { status: 401 });
  const { tags } = (await req.json()) as { tags?: unknown };
  if (!Array.isArray(tags) || !tags.every((t) => typeof t === 'string')) return Response.json({ error: 'Bad request' }, { status: 400 });
  for (const t of tags) revalidateTag(t, { expire: 0 });
  return Response.json({ ok: true });
}
