import { useTranslation } from 'react-i18next';
import type { CriteriaValue, CriterionConfig } from '@/api/types';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/utils/classNames';
import { criteriaValuesEqual, type AvailableCriteriaOption } from '@/utils/variantResolver';

export interface CriterionSelectorProps {
  config: CriterionConfig;
  selected?: CriteriaValue;
  available: AvailableCriteriaOption[];
  onSelect: (value: CriteriaValue) => void;
}

export function CriterionSelector({ config, selected, available, onSelect }: CriterionSelectorProps) {
  const { t } = useTranslation('product');

  if (config.valueType === 'color') {
    return (
      <div className="flex items-center gap-2 flex-wrap" role="radiogroup" aria-label={config.name}>
        {available.map(({ value, key, reachable, inStock }) => {
          if (value.valueType !== 'color') return null;
          const isSelected = !!selected && criteriaValuesEqual(selected, value);
          const title =
            value.label +
            (!reachable ? ` — ${t('criteria.unavailable')}` : !inStock ? ` — ${t('criteria.outOfStock')}` : '');
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={!reachable}
              onClick={() => onSelect(value)}
              title={title}
              className={cn(
                'relative h-10 w-10 rounded-full transition ring-1 ring-inset',
                isSelected ? 'ring-2' : 'ring-ink-900/10',
                !reachable && 'opacity-30 cursor-not-allowed',
              )}
              style={{
                background: value.hex,
                outline: isSelected ? '2px solid var(--accent)' : 'none',
                outlineOffset: 2,
              }}
            >
              {isSelected && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <Icon name="check" size={16} className="text-white drop-shadow" />
                </span>
              )}
              {!inStock && reachable && (
                <span
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  aria-hidden="true"
                >
                  <span className="block h-[1.5px] w-[28px] bg-ink-900/40 rotate-45" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  if (config.valueType === 'boolean') {
    const trueOpt = available.find((a) => a.value.valueType === 'boolean' && a.value.value === true);
    const falseOpt = available.find(
      (a) => a.value.valueType === 'boolean' && a.value.value === false,
    );
    const ordered = [trueOpt, falseOpt].filter(Boolean) as AvailableCriteriaOption[];
    return (
      <div
        className="inline-flex p-1 rounded-lg border border-cream-300 bg-cream-100"
        role="radiogroup"
        aria-label={config.name}
      >
        {ordered.map(({ value, key, reachable }) => {
          if (value.valueType !== 'boolean') return null;
          const isSelected = !!selected && criteriaValuesEqual(selected, value);
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={!reachable}
              onClick={() => onSelect(value)}
              className={cn(
                'px-4 h-8 rounded-md text-sm transition',
                isSelected
                  ? 'bg-cream-50 shadow-softer text-ink-650'
                  : 'text-ink-600 hover:text-ink-650',
                !reachable && 'opacity-30 cursor-not-allowed',
              )}
            >
              {value.value ? t('criteria.yes') : t('criteria.no')}
            </button>
          );
        })}
      </div>
    );
  }

  // string + number → chips
  return (
    <div className="flex items-center gap-2 flex-wrap" role="radiogroup" aria-label={config.name}>
      {available.map(({ value, key, reachable, inStock }) => {
        if (value.valueType !== 'string' && value.valueType !== 'number') return null;
        const isSelected = !!selected && criteriaValuesEqual(selected, value);
        const label =
          value.valueType === 'number'
            ? `${value.value}${value.unit ? ` ${value.unit}` : ''}`
            : value.value;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={!reachable}
            onClick={() => onSelect(value)}
            className={cn(
              'h-10 min-w-[3rem] px-4 rounded-lg text-sm font-medium transition border',
              isSelected
                ? 'border-clay-500 bg-clay-500 text-cream-50'
                : 'border-ink-900/15 text-ink-800 hover:border-ink-900/40 bg-cream-50',
              !reachable && 'opacity-30 cursor-not-allowed line-through',
            )}
          >
            {label}
            {reachable && !inStock && (
              <span className="ml-1.5 text-[10px] opacity-60">· {t('criteria.out')}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function selectionSummary(value: CriteriaValue, yesLabel = 'Yes', noLabel = 'No'): string {
  switch (value.valueType) {
    case 'color':
      return value.label;
    case 'string':
      return value.value;
    case 'number':
      return `${value.value}${value.unit ? ` ${value.unit}` : ''}`;
    case 'boolean':
      return value.value ? yesLabel : noLabel;
  }
}
