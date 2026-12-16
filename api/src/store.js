import { config } from './config.js';

// Tells the store which pages changed, so only those are rebuilt.
export async function refreshStore(...tags) {
  try {
    const r = await fetch(`${config.storeUrl}/api/revalidate`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${config.revalidateSecret}` },
      body: JSON.stringify({ tags }), signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) console.warn(`Store refresh answered ${r.status}`);
  } catch (e) {
    console.warn(`Store refresh failed: ${e.message}`);
  }
}
