import { describe, expect, it } from 'vitest';
import {
  formatCount,
  formatFixedNumber,
  formatPercent,
} from './analysis-formatters.tsx';

describe('analysis formatters', () => {
  it('groups counts with thousands separators', () => {
    expect(formatCount(4096)).toBe('4,096');
    expect(formatCount(0)).toBe('0');
  });

  it('formats percents at the requested precision', () => {
    expect(formatPercent(0.5)).toBe('50%');
    expect(formatPercent(0.5, 1)).toBe('50.0%');
    expect(formatPercent(0.1234, 2)).toBe('12.34%');
  });

  it('pads fixed numbers to the requested digits', () => {
    expect(formatFixedNumber(0.5, 3)).toBe('0.500');
    expect(formatFixedNumber(1.23456, 2)).toBe('1.23');
  });
});

describe('analysis formatters locale', () => {
  it('formats counts for the locale it is given', () => {
    expect(formatCount(12_345, 'de-DE')).toBe('12.345');
  });

  it('formats percents for the locale it is given', () => {
    expect(formatPercent(0.5, 0, 'de-DE')).toBe('50\u00a0%');
  });

  it('formats fixed numbers for the locale it is given', () => {
    expect(formatFixedNumber(1.5, 2, 'de-DE')).toBe('1,50');
  });
});
