import { describe, expect, it } from 'vitest';
import {
  formatLocalizedNumber,
  transliterateDigits,
} from './format-localized-number.ts';

describe('formatLocalizedNumber', () => {
  it('uses the locale default with no explicit system', () => {
    expect(formatLocalizedNumber(1234.5, 'en-US')).toBe('1,234.5');
  });

  it('renders Eastern Arabic-Indic digits on request', () => {
    expect(
      formatLocalizedNumber(1234.5, 'ar', { numberingSystem: 'arab' })
    ).toBe('١٬٢٣٤٫٥');
  });

  it('renders Western digits for Arabic on request', () => {
    expect(
      formatLocalizedNumber(1234.5, 'ar-EG', { numberingSystem: 'latn' })
    ).toBe('1,234.5');
  });

  it('keeps the locale separators while swapping digits', () => {
    // Hindi groups in lakhs; the digit set must not change that.
    expect(
      formatLocalizedNumber(1234567, 'hi', { numberingSystem: 'deva' })
    ).toBe('१२,३४,५६७');
  });

  it('applies fraction digit bounds', () => {
    expect(
      formatLocalizedNumber(1.5, 'en-US', {
        minimumFractionDigits: 3,
        maximumFractionDigits: 3,
      })
    ).toBe('1.500');
  });

  it('formats percentages', () => {
    expect(
      formatLocalizedNumber(0.256, 'en-US', {
        style: 'percent',
        maximumFractionDigits: 1,
      })
    ).toBe('25.6%');
  });

  it('drops grouping when asked', () => {
    expect(
      formatLocalizedNumber(1234567, 'en-US', { useGrouping: false })
    ).toBe('1234567');
  });

  it('uses the locale own magnitude words in compact form', () => {
    expect(formatLocalizedNumber(12_345_678, 'en-US', { compact: true })).toBe(
      '12M'
    );
    // Chinese counts in ten-thousands, so the same value reads in 万.
    expect(formatLocalizedNumber(12_345_678, 'zh-CN', { compact: true })).toBe(
      '1235万'
    );
  });

  it('returns the same formatter for repeated calls', () => {
    const first = formatLocalizedNumber(1000, 'en-US', {
      numberingSystem: 'arab',
    });
    const second = formatLocalizedNumber(1000, 'en-US', {
      numberingSystem: 'arab',
    });
    expect(first).toBe(second);
  });

  it('does not let options collide in the formatter cache', () => {
    expect(formatLocalizedNumber(0.5, 'en-US', { style: 'percent' })).not.toBe(
      formatLocalizedNumber(0.5, 'en-US')
    );
  });
});

describe('transliterateDigits', () => {
  it('replaces digits inside surrounding text', () => {
    expect(transliterateDigits('Level 12 of 30', 'arab')).toBe(
      'Level ١٢ of ٣٠'
    );
  });

  it('leaves non-digits alone', () => {
    expect(transliterateDigits('v1.2.3-beta', 'deva')).toBe('v१.२.३-beta');
  });

  it('is a no-op for latn', () => {
    expect(transliterateDigits('42', 'latn')).toBe('42');
  });

  it('is a no-op for an empty system', () => {
    expect(transliterateDigits('42', '')).toBe('42');
  });

  it('is idempotent', () => {
    const once = transliterateDigits('7 of 9', 'beng');
    expect(transliterateDigits(once, 'beng')).toBe(once);
  });

  it('leaves text unchanged for a system Intl cannot render', () => {
    // `hansfin` is algorithmic; silently emitting Western digits would be worse
    // than leaving the string alone.
    expect(transliterateDigits('1234', 'hansfin')).toBe('1234');
    expect(transliterateDigits('1234', 'nonesuch')).toBe('1234');
  });

  it('caches the digit table across calls', () => {
    expect(transliterateDigits('5', 'thai')).toBe(
      transliterateDigits('5', 'thai')
    );
  });
});
