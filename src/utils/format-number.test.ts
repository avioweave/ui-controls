// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  formatCount,
  formatFixedNumber,
  formatNullableFixedNumber,
  formatPercent,
  formatPercentOfReference,
} from './format-number.ts';

describe('format-number', () => {
  it('formats counts with locale grouping', () => {
    expect(formatCount(12_345)).toBe('12,345');
  });

  it('formats fixed precision values', () => {
    expect(formatFixedNumber(1 / 3, 3)).toBe('0.333');
    expect(formatFixedNumber(2, 0)).toBe('2');
  });

  it('formats percentages', () => {
    expect(formatPercent(0.125, 2)).toBe('12.50%');
    expect(formatPercentOfReference(50, 40)).toBe('125% of reference');
  });

  it('falls back for nullable fixed numbers', () => {
    expect(formatNullableFixedNumber(null, 2)).toBe('n/a');
    expect(formatNullableFixedNumber(1 / 3, 4)).toBe('0.3333');
  });
});

describe('formatPercentOfReference edge cases', () => {
  it('reports unusable inputs as unavailable', () => {
    expect(formatPercentOfReference(Number.NaN, 10)).toBe('n/a');
    expect(formatPercentOfReference(10, Number.NaN)).toBe('n/a');
    expect(formatPercentOfReference(10, 0)).toBe('n/a');
  });

  it('drops the fraction once the value reaches the reference', () => {
    expect(formatPercentOfReference(5, 10)).toBe('50.00% of reference');
    expect(formatPercentOfReference(20, 10)).toBe('200% of reference');
  });
});

describe('format-number locale', () => {
  it('formats counts for the locale it is given', () => {
    expect(formatCount(12_345, 'de-DE')).toBe('12.345');
  });

  it('formats fixed numbers for the locale it is given', () => {
    expect(formatFixedNumber(1.5, 2, 'de-DE')).toBe('1,50');
  });

  it('formats percents for the locale it is given', () => {
    expect(formatPercent(0.125, 1, 'de-DE')).toBe('12,5\u00a0%');
  });

  it('passes the locale through the nullable wrapper', () => {
    expect(formatNullableFixedNumber(1.5, 2, 'n/a', 'de-DE')).toBe('1,50');
  });

  it('passes the locale through the reference percent', () => {
    expect(formatPercentOfReference(0.125, 1, 'de-DE')).toBe(
      '12,50\u00a0% of reference'
    );
  });
});
