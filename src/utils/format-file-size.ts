import { type FormatLocale, numberFormat } from '../internal/format-locale.ts';

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

export function formatFileSize(bytes: number, locale?: FormatLocale): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes === 0) return '0 B';

  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    UNITS.length - 1
  );
  const value = bytes / 1024 ** exponent;
  const formatter = numberFormat(locale, {
    maximumFractionDigits: exponent === 0 ? 0 : 1,
  });

  return `${formatter.format(value)} ${UNITS[exponent]}`;
}

export function truncateFileName(name: string, maxLength: number): string {
  if (name.length <= maxLength) return name;
  return `…${name.slice(-(maxLength - 1))}`;
}

export function getFileExtension(name: string): string {
  const base = name.includes('/')
    ? name.slice(name.lastIndexOf('/') + 1)
    : name;
  const dot = base.lastIndexOf('.');
  if (dot <= 0) return '';
  return base.slice(dot + 1).toLowerCase();
}
