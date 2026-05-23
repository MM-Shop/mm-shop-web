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

/**
 * For a given criterion, report each candidate value's reachability + stock state across
 * the WHOLE variant set — independent of what the user has selected for other criteria.
 * Clicking an option always rebuilds the rest of the selection (see `setCriterion`), so
 * disabling based on the held-fixed selection would trap the user in dead ends.
 */
export function getAvailableValuesForCriterion(
  variants: readonly NormalizedVariant[],
  targetSlug: string,
  allValues: readonly CriteriaValue[],
): AvailableCriteriaOption[] {
  return allValues.map((cv) => {
    const matching = variants.filter((v) => {
      const have = v.criteria[targetSlug];
      return have ? criteriaValuesEqual(have, cv) : false;
    });
    return {
      value: cv,
      key: criteriaValueKey(cv),
      reachable: matching.length > 0,
      inStock: matching.some((v) => v.stockQty > 0 && v.isActive),
    };
  });
}
