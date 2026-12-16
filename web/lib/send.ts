'use client';
export type Failure = { error: string; fields?: Record<string, string> };

export async function send<T>(path: string, body: object): Promise<{ data?: T; fail?: Failure }> {
  try {
    const r = await fetch(`/backend${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await r.json();
    return r.ok ? { data } : { fail: data };
  } catch {
    return { fail: { error: 'We could not reach the store. Please check your internet and try again.' } };
  }
}
