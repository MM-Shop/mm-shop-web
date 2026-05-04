import { describe, expect, it } from 'vitest';
import { formatPrice, formatPriceRange, stockLabel } from '../format';

describe('formatPrice', () => {
  it('formats numbers', () => {
    expect(formatPrice(9.99)).toBe('$9.99');
    expect(formatPrice(0)).toBe('$0.00');
    expect(formatPrice(1)).toBe('$1.00');
  });

  it('formats numeric strings', () => {
    expect(formatPrice('12.50')).toBe('$12.50');
    expect(formatPrice('0.5')).toBe('$0.50');
  });
});

describe('formatPriceRange', () => {
  it('collapses when min equals max', () => {
    expect(formatPriceRange({ min: 9.99, max: 9.99 })).toBe('$9.99');
  });

  it('renders an em-dash range otherwise', () => {
    expect(formatPriceRange({ min: 5.99, max: 12.99 })).toBe('$5.99 – $12.99');
  });
});

describe('stockLabel', () => {
  it('boundary cases', () => {
    expect(stockLabel(0)).toEqual({ label: 'Out of stock', tone: 'out' });
    expect(stockLabel(1)).toEqual({ label: 'Only 1 left', tone: 'low' });
    expect(stockLabel(5)).toEqual({ label: 'Only 5 left', tone: 'low' });
    expect(stockLabel(6)).toEqual({ label: 'In stock', tone: 'ok' });
    expect(stockLabel(-3)).toEqual({ label: 'Out of stock', tone: 'out' });
  });
});
