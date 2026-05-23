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
  return { id, sku: id, name: id, stockQty, isActive, criteria, images: [] };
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

  it('reachable when any variant carries the value', () => {
    const result = getAvailableValuesForCriterion(variants, 'size', [sizeS, sizeM]);
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeS))!.reachable).toBe(true);
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeM))!.reachable).toBe(true);
  });

  it('inStock when at least one active variant with this value has stock', () => {
    const result = getAvailableValuesForCriterion(variants, 'size', [sizeS, sizeM]);
    // S → v1 (sage+S, 5, active) → in stock
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeS))!.inStock).toBe(true);
    // M → v2 (sage+M, 0) + v4 (clay+M, 4, inactive) → no active+stocked variant
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeM))!.inStock).toBe(false);
  });

  it('unreachable when no variant has the value at all', () => {
    const noMatch: NormalizedVariant[] = [variant('v1', { color: sage, size: sizeS }, 5)];
    const result = getAvailableValuesForCriterion(noMatch, 'size', [sizeS, sizeM]);
    expect(result.find((r) => criteriaValuesEqual(r.value, sizeM))!.reachable).toBe(false);
  });
});
