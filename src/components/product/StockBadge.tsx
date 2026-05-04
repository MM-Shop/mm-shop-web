import { stockLabel } from '@/utils/format';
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
  const { label, tone } = stockLabel(qty);
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink-700">
      <span className={cn('h-2 w-2 rounded-full', DOT[tone])} aria-hidden="true" />
      {label}
    </span>
  );
}
