import type { CriterionConfig, NormalizedVariant } from '@/api/types';
import { formatPrice } from '@/utils/format';
import { cn } from '@/utils/classNames';
import { CriteriaValueDisplay } from './CriteriaValueDisplay';
import { StockBadge } from './StockBadge';

export interface VariantTableProps {
  variants: NormalizedVariant[];
  criteriaConfig: CriterionConfig[];
}

export function VariantTable({ variants, criteriaConfig }: VariantTableProps) {
  return (
    <div className="rounded-2xl border border-cream-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-cream-100/50 text-ink-500 text-xs uppercase tracking-wider">
          <tr>
            <th className="text-left px-5 py-3 font-medium">SKU</th>
            {criteriaConfig.map((c) => (
              <th key={c.slug} className="text-left px-5 py-3 font-medium">
                {c.name}
              </th>
            ))}
            <th className="text-left px-5 py-3 font-medium">Price</th>
            <th className="text-left px-5 py-3 font-medium">Stock</th>
          </tr>
        </thead>
        <tbody>
          {variants.map((v, i) => (
            <tr key={v.id} className={cn('border-t border-cream-200', i % 2 ? 'bg-cream-50/50' : '')}>
              <td className="px-5 py-3 font-mono text-xs text-ink-700">{v.sku}</td>
              {criteriaConfig.map((c) => (
                <td key={c.slug} className="px-5 py-3">
                  <CriteriaValueDisplay
                    value={v.criteria[c.slug]}
                    size={18}
                    showLabel={c.valueType === 'color'}
                  />
                </td>
              ))}
              <td className="px-5 py-3 text-ink-900">{formatPrice(v.price)}</td>
              <td className="px-5 py-3">
                <StockBadge qty={v.stockQty} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
