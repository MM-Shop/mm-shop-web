import { describe, expect, it } from 'vitest';
import type { CriteriaValue, NormalizedVariant } from '@/api/types';
import {
  criteriaValueKey,
  criteriaValuesEqual,
  findMatchingVariant,
  getAvailableValuesForCriterion,
} from '../variantResolver';

const sage: CriteriaValue = { valueType: 'color', criteriaName: 'Color', hex: '#a3b899', label: 'Sage' };
const clay: CriteriaValue = { valueType: 'color', criteriaName: 'Color', hex: '#c8553d', label: 'Clay' };
const sizeS: CriteriaValue = { valueType: 'string', criteriaName: 'Size', value: 'S' };
const sizeM: CriteriaValue = { valueType: 'string', criteriaName: 'Size', value: 'M' };
const cap150: CriteriaValue = { valueType: 'number', criteriaName: 'Capacity', value: 150, unit: 'ml' };
const dishOk: CriteriaValue = { valueType: 'boolean', criteriaName: 'Dishwasher', value: true };

function variant(
  id: string,
  criteria: Record<string, CriteriaValue>,
  stockQty: number,
  isActive = true,
): NormalizedVariant {
  return { id, sku: id, name: id, price: 9.99, stockQty, isActive, criteria };
}

describe('criteriaValueKey', () => {
  it('keys per valueType', () => {
    expect(criteriaValueKey(sage)).toBe('c:#a3b899');
    expect(criteriaValueKey(sizeM)).toBe('s:M');
    expect(criteriaValueKey(cap150)).toBe('n:150');
    expect(criteriaValueKey(dishOk)).toBe('b:true');
  });
});

describe('criteriaValuesEqual', () => {
  it('equal/not-equal', () => {
    expect(criteriaValuesEqual(sage, sage)).toBe(true);
    expect(criteriaValuesEqual(sage, clay)).toBe(false);
    expect(criteriaValuesEqual(sizeM, sizeS)).toBe(false);
  });
});

describe('findMatchingVariant', () => {
  const variants: NormalizedVariant[] = [
    variant('v1', { color: sage, size: sizeS }, 5),
    variant('v2', { color: sage, size: sizeM }, 0),
    variant('v3', { color: clay, size: sizeS }, 3),
  ];

  it('returns null on empty selection', () => {
    expect(findMatchingVariant(variants, {})).toBeNull();
  });

  it('returns the matching variant', () => {
    const r = findMatchingVariant(variants, { color: clay, size: sizeS });
    expect(r?.id).toBe('v3');
  });

  it('returns null when no variant matches', () => {
    expect(findMatchingVariant(variants, { color: clay, size: sizeM })).toBeNull();
  });

  it('partial selection (subset of slugs) finds the first variant matching the subset', () => {
    expect(findMatchingVariant(variants, { color: sage })?.id).toBe('v1');
  });
});

describe('getAvailableValuesForCriterion', () => {
  const variants: NormalizedVariant[] = [
    variant('v1', { color: sage, size: sizeS }, 5),
    variant('v2', { color: sage, size: sizeM }, 0),
    variant('v3', { color: clay, size: sizeS }, 3),
    variant('v4', { color: clay, size: sizeM }, 4, false),
  ];

  it('reachable depends on the held-fixed other selection', () => {
    const result = getAvailableValuesForCriterion(variants, { color: sage }, 'size', [sizeS, sizeM]);
    const sR = result.find((r) => criteriaValuesEqual(r.value, sizeS))!;
    const mR = result.find((r) => criteriaValuesEqual(r.value, sizeM))!;
    expect(sR.reachable).toBe(true);
    expect(mR.reachable).toBe(true);
  });

  it('inStock honours stockQty: 0', () => {
    const result = getAvailableValuesForCriterion(variants, { color: sage }, 'size', [sizeS, sizeM]);
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeS))!.inStock).toBe(true);
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeM))!.inStock).toBe(false);
  });

  it('inStock honours isActive: false', () => {
    const result = getAvailableValuesForCriterion(variants, { color: clay }, 'size', [sizeS, sizeM]);
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeS))!.inStock).toBe(true);
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeM))!.inStock).toBe(false);
  });

  it('unreachable when no variant has the combo', () => {
    const noMatch: NormalizedVariant[] = [variant('v1', { color: sage, size: sizeS }, 5)];
    const result = getAvailableValuesForCriterion(noMatch, { color: sage }, 'size', [sizeS, sizeM]);
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeM))!.reachable).toBe(false);
  });
});
