import { type FormatLocale, numberFormat } from '../internal/format-locale.ts';

export function formatDuration(
  durationMs: number | null,
  locale?: FormatLocale
) {
  const NUM = numberFormat(locale);

  if (durationMs === null || !Number.isFinite(durationMs)) {
    return 'estimating...';
  }

  const totalSeconds = Math.max(0, Math.ceil(durationMs / 1000));
  if (totalSeconds < 60) {
    return `${NUM.format(totalSeconds)}s`;
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) {
    return `${NUM.format(minutes)}m ${NUM.format(seconds)}s`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${NUM.format(hours)}h ${NUM.format(remainingMinutes)}m`;
}

export function formatClockDuration(durationMs: number, locale?: FormatLocale) {
  const NUM = numberFormat(locale);
  const PAD2 = numberFormat(locale, { minimumIntegerDigits: 2 });

  const totalSeconds = Math.max(0, Math.ceil(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${NUM.format(minutes)}:${PAD2.format(seconds)}`;
}
