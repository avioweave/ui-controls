import { type FormatLocale, numberFormat } from '../internal/format-locale.ts';

export function formatDistance(meters: number, locale?: FormatLocale) {
  const WHOLE_NUMBER_FORMATTER = numberFormat(locale, {
    maximumFractionDigits: 0,
  });
  const MEASUREMENT_FORMATTER = numberFormat(locale, {
    maximumFractionDigits: 2,
  });

  if (!Number.isFinite(meters)) {
    return 'n/a';
  }

  if (meters >= 1_000_000) {
    return `${WHOLE_NUMBER_FORMATTER.format(meters / 1_000)} km`;
  }

  if (meters >= 1_000) {
    return `${MEASUREMENT_FORMATTER.format(meters / 1_000)} km`;
  }

  return `${MEASUREMENT_FORMATTER.format(meters)} m`;
}
