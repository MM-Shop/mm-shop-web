import type { CriteriaValue, NormalizedVariant } from '@/api/types';

export type Selection = Record<string, CriteriaValue>;

export function criteriaValueKey(cv: CriteriaValue): string {
  switch (cv.valueType) {
    case 'color':
      return `c:${cv.hex}`;
    case 'boolean':
      return `b:${cv.value}`;
    case 'number':
      return `n:${cv.value}`;
    case 'string':
      return `s:${cv.value}`;
  }
}

export function criteriaValuesEqual(a: CriteriaValue, b: CriteriaValue): boolean {
  return criteriaValueKey(a) === criteriaValueKey(b);
}

export function findMatchingVariant(
  variants: readonly NormalizedVariant[],
  selected: Selection,
): NormalizedVariant | null {
  const slugs = Object.keys(selected);
  if (slugs.length === 0) return null;
  return (
    variants.find((v) =>
      slugs.every((slug) => {
        const have = v.criteria[slug];
        return have ? criteriaValuesEqual(selected[slug], have) : false;
      }),
    ) ?? null
  );
}

export interface AvailableCriteriaOption {
  value: CriteriaValue;
  key: string;
  reachable: boolean;
  inStock: boolean;
}

export function getAvailableValuesForCriterion(
  variants: readonly NormalizedVariant[],
  currentSelection: Selection,
  targetSlug: string,
  allValues: readonly CriteriaValue[],
): AvailableCriteriaOption[] {
  const others = Object.keys(currentSelection).filter((s) => s !== targetSlug);
  return allValues.map((cv) => {
    const matching = variants.filter((v) => {
      const have = v.criteria[targetSlug];
      if (!have || !criteriaValuesEqual(have, cv)) return false;
      return others.every((s) => {
        const sel = currentSelection[s];
        const h = v.criteria[s];
        return h ? criteriaValuesEqual(sel, h) : false;
      });
    });
    return {
      value: cv,
      key: criteriaValueKey(cv),
      reachable: matching.length > 0,
      inStock: matching.some((v) => v.stockQty > 0 && v.isActive),
    };
  });
}
