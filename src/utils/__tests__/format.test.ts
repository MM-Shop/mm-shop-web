import { describe, expect, it } from 'vitest';
import { stockLabel } from '../format';

describe('stockLabel', () => {
  it('boundary cases', () => {
    expect(stockLabel(0)).toEqual({ label: 'Out of stock', tone: 'out' });
    expect(stockLabel(1)).toEqual({ label: 'Only 1 left', tone: 'low' });
    expect(stockLabel(5)).toEqual({ label: 'Only 5 left', tone: 'low' });
    expect(stockLabel(6)).toEqual({ label: 'In stock', tone: 'ok' });
    expect(stockLabel(-3)).toEqual({ label: 'Out of stock', tone: 'out' });
  });
});
