import { useTranslation } from 'react-i18next';
import type { CriterionConfig, NormalizedVariant } from '@/api/types';
import { cn } from '@/utils/classNames';
import { CriteriaValueDisplay } from './CriteriaValueDisplay';
import { StockBadge } from './StockBadge';

export interface VariantTableProps {
  variants: NormalizedVariant[];
  criteriaConfig: CriterionConfig[];
}

export function VariantTable({ variants, criteriaConfig }: VariantTableProps) {
  const { t } = useTranslation('product');
  return (
    <div className="rounded-2xl border border-cream-200 overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm">
        <thead className="bg-cream-100/50 text-ink-500 text-xs uppercase tracking-wider">
          <tr>
            {criteriaConfig.map((c) => (
              <th key={c.slug} className="text-left px-5 py-3 font-medium">
                {c.name}
              </th>
            ))}
            <th className="text-left px-5 py-3 font-medium">{t('variantTable.stockHeader')}</th>
          </tr>
        </thead>
        <tbody>
          {variants.map((v, i) => (
            <tr key={v.id} className={cn('border-t border-cream-200', i % 2 ? 'bg-cream-50/50' : '')}>
              {criteriaConfig.map((c) => (
                <td key={c.slug} className="px-5 py-3">
                  <CriteriaValueDisplay
                    value={v.criteria[c.slug]}
                    size={18}
                    showLabel={c.valueType === 'color'}
                  />
                </td>
              ))}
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
