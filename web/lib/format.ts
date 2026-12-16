export const rupees = (n: number) => `${n < 0 ? '−' : ''}₹${Math.abs(n).toLocaleString('en-IN')}`;
export const media = (id: string, w: number) => `/media/${id}-${w}.webp`;
export const readTime = (blocks: { heading: string; text: string }[]) => Math.max(1, Math.ceil(blocks.map((b) => `${b.heading} ${b.text}`).join(' ').split(/\s+/).length / 200));
