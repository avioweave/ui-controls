import { withNumberingSystem } from './numbering-systems.ts';

export type LocalizedNumberOptions = {
  /** Unicode `nu` key. Omit to use the locale's own default digits. */
  numberingSystem?: string | undefined;
  minimumFractionDigits?: number | undefined;
  maximumFractionDigits?: number | undefined;
  /**
   * Short form using the locale's own magnitude words: `12M` in English,
   * `1235万` in Chinese, `١٢ مليون` in Arabic.
   */
  compact?: boolean | undefined;
  style?: 'decimal' | 'percent' | undefined;
  useGrouping?: boolean | undefined;
};

const cache = new Map<string, Intl.NumberFormat>();

function getFormatter(locale: string, options: LocalizedNumberOptions) {
  const tag = withNumberingSystem(locale, options.numberingSystem);
  const key = `${tag}|${options.style ?? 'decimal'}|${options.minimumFractionDigits ?? ''}|${options.maximumFractionDigits ?? ''}|${options.compact ? 'c' : ''}|${options.useGrouping === false ? 'n' : ''}`;

  let formatter = cache.get(key);
  if (formatter) return formatter;

  const intlOptions: Intl.NumberFormatOptions = {};
  if (options.style) intlOptions.style = options.style;
  if (options.minimumFractionDigits !== undefined)
    intlOptions.minimumFractionDigits = options.minimumFractionDigits;
  if (options.maximumFractionDigits !== undefined)
    intlOptions.maximumFractionDigits = options.maximumFractionDigits;
  if (options.compact) {
    intlOptions.notation = 'compact';
    intlOptions.compactDisplay = 'short';
  }
  if (options.useGrouping === false) intlOptions.useGrouping = false;

  formatter = new Intl.NumberFormat(tag, intlOptions);
  cache.set(key, formatter);
  return formatter;
}

/** Format `value` for `locale`, optionally in a chosen digit set. */
export function formatLocalizedNumber(
  value: number,
  locale: string,
  options: LocalizedNumberOptions = {}
): string {
  return getFormatter(locale, options).format(value);
}

/**
 * Re-render digits already inside a string, leaving everything else alone.
 *
 * For text a formatter never saw — a translated template, a serial, a version.
 * Only ASCII `0`-`9` are converted, so running it twice is a no-op.
 */
export function transliterateDigits(
  text: string,
  numberingSystem: string
): string {
  if (!numberingSystem || numberingSystem === 'latn') return text;

  const digits = getDigitTable(numberingSystem);
  if (!digits) return text;

  return text.replace(/[0-9]/g, (digit) => digits[Number(digit)]!);
}

const digitTableCache = new Map<string, readonly string[] | null>();

function getDigitTable(numberingSystem: string): readonly string[] | null {
  const cached = digitTableCache.get(numberingSystem);
  if (cached !== undefined) return cached;

  let table: readonly string[] | null;
  try {
    const formatter = new Intl.NumberFormat(`en-u-nu-${numberingSystem}`, {
      useGrouping: false,
    });
    const rendered = Array.from({ length: 10 }, (_, i) => formatter.format(i));
    // A runtime that dropped the key renders ASCII, which is not a translation.
    table = rendered.join('') === '0123456789' ? null : rendered;
  } catch {
    table = null;
  }

  digitTableCache.set(numberingSystem, table);
  return table;
}
