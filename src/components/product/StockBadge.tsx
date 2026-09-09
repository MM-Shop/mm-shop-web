import { useTranslation } from 'react-i18next';
import { stockTone } from '@/utils/format';
import { cn } from '@/utils/classNames';

const DOT: Record<'ok' | 'low' | 'out', string> = {
  ok: 'bg-emerald-500',
  low: 'bg-amber-500',
  out: 'bg-red-500',
};

export interface StockBadgeProps {
  qty: number;
}

export function StockBadge({ qty }: StockBadgeProps) {
  const { t } = useTranslation('product');
  const tone = stockTone(qty);
  let label: string;
  if (qty <= 0) label = t('stock.outOfStock');
  else if (qty <= 5) label = t('stock.onlyLeft', { count: qty });
  else label = t('stock.inStock');

  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink-700">
      <span className={cn('h-2 w-2 rounded-full', DOT[tone])} aria-hidden="true" />
      {label}
    </span>
  );
}
