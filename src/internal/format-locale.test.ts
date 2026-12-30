// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { dateTimeFormat, numberFormat } from './format-locale.ts';

describe('numberFormat', () => {
  it('formats for the locale it is given, not the runtime default', () => {
    expect(numberFormat('de-DE').format(1234.5)).toBe('1.234,5');
    expect(numberFormat('en-US').format(1234.5)).toBe('1,234.5');
  });

  it('caches by locale as well as options', () => {
    const de = numberFormat('de-DE', { maximumFractionDigits: 2 });
    const en = numberFormat('en-US', { maximumFractionDigits: 2 });

    expect(de).not.toBe(en);
    expect(numberFormat('de-DE', { maximumFractionDigits: 2 })).toBe(de);
  });

  it('treats different options for one locale as different formatters', () => {
    expect(numberFormat('en-US', { maximumFractionDigits: 0 })).not.toBe(
      numberFormat('en-US', { maximumFractionDigits: 2 })
    );
  });

  it('follows the runtime default when the caller has no locale', () => {
    expect(numberFormat(undefined).format(1)).toBe(
      new Intl.NumberFormat(undefined).format(1)
    );
  });

  it('carries the numbering system through a locale tag', () => {
    expect(numberFormat('ar-EG-u-nu-arab').format(12)).toBe('١٢');
  });
});

describe('dateTimeFormat', () => {
  it('formats for the locale it is given', () => {
    const at = Date.UTC(2026, 0, 2, 15, 4);
    const options = {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    } as const;

    expect(dateTimeFormat('en-US', options).format(at)).toBe('1/2/2026');
    expect(dateTimeFormat('de-DE', options).format(at)).toBe('2.1.2026');
  });

  it('caches by locale as well as options', () => {
    const options = { timeZone: 'UTC', hour: '2-digit' } as const;

    expect(dateTimeFormat('en-US', options)).toBe(
      dateTimeFormat('en-US', options)
    );
    expect(dateTimeFormat('en-US', options)).not.toBe(
      dateTimeFormat('de-DE', options)
    );
  });
});
