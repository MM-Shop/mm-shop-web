export type StockTone = 'ok' | 'low' | 'out';

export function stockTone(qty: number): StockTone {
  if (qty <= 0) return 'out';
  if (qty <= 5) return 'low';
  return 'ok';
}

export function stockLabel(qty: number): { label: string; tone: StockTone } {
  const tone = stockTone(qty);
  if (qty <= 0) return { label: 'Out of stock', tone };
  if (qty <= 5) return { label: `Only ${qty} left`, tone };
  return { label: 'In stock', tone };
}
