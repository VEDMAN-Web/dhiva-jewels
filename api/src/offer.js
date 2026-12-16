// Every full group of `count` pieces costs `price`. The dearest pieces are grouped first, so the shopper always gets the best saving.
export function totals(lines, { offer, delivery }) {
  const prices = lines.flatMap((l) => Array(l.qty).fill(l.price)).sort((a, b) => b - a);
  const subtotal = prices.reduce((a, b) => a + b, 0);
  let pay = subtotal;
  if (offer.on) {
    pay = 0;
    for (let i = 0; i < prices.length; i += offer.count) {
      const group = prices.slice(i, i + offer.count);
      const sum = group.reduce((a, b) => a + b, 0);
      pay += group.length === offer.count ? Math.min(sum, offer.price) : sum;
    }
  }
  const fee = !prices.length || (delivery.freeAbove > 0 && pay >= delivery.freeAbove) ? 0 : delivery.fee;
  const left = prices.length % offer.count;
  return { count: prices.length, subtotal, discount: subtotal - pay, delivery: fee, total: pay + fee, toNext: offer.on && left ? offer.count - left : 0 };
}
