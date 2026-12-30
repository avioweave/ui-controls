import { type FormatLocale, numberFormat } from '../internal/format-locale.ts';

export function formatCount(value: number, locale?: FormatLocale) {
  return numberFormat(locale).format(value);
}

export function formatFixedNumber(
  value: number,
  fractionDigits: number,
  locale?: FormatLocale
) {
  return numberFormat(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatPercent(
  value: number,
  fractionDigits = 1,
  locale?: FormatLocale
) {
  return numberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatNullableFixedNumber(
  value: number | null,
  fractionDigits: number,
  fallback = 'n/a',
  locale?: FormatLocale
) {
  return value === null
    ? fallback
    : formatFixedNumber(value, fractionDigits, locale);
}

export function formatPercentOfReference(
  value: number,
  reference: number,
  locale?: FormatLocale
) {
  if (
    !Number.isFinite(value) ||
    !Number.isFinite(reference) ||
    reference === 0
  ) {
    return 'n/a';
  }

  const ratio = value / reference;
  const fractionDigits = ratio >= 1 ? 0 : 2;
  return `${formatPercent(ratio, fractionDigits, locale)} of reference`;
}
