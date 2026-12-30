import { type FormatLocale, numberFormat } from './format-locale.ts';

export function formatCount(value: number, locale?: FormatLocale) {
  return numberFormat(locale).format(value);
}

export function formatPercent(
  value: number,
  fractionDigits = 0,
  locale?: FormatLocale
) {
  return numberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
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
