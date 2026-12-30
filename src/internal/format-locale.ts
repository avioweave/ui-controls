/**
 * The one place the browser's own locale is the answer.
 *
 * A formatter built with an implicit locale is not neutral - it is bound to
 * whatever the browser booted in, at the moment the module loaded, forever.
 * That is a real choice, and it belongs in one file with a reason rather than
 * in every module by omission.
 *
 * `locale` is `undefined` when the caller has none to give. Passing it on is
 * deliberate: `Intl` reads it as "use the runtime default", which is the
 * behaviour every call site had before the locale became an argument.
 */
export type FormatLocale = string | undefined;

const numberCache = new Map<string, Intl.NumberFormat>();
const dateTimeCache = new Map<string, Intl.DateTimeFormat>();

/**
 * Keyed by locale as well as options, because the whole point is that one
 * module may format for more than one locale in a session. A cache keyed on
 * options alone is the module-level singleton again, one level down.
 */
function key(locale: FormatLocale, options: object | undefined) {
  return `${locale ?? ''}|${options ? JSON.stringify(options) : ''}`;
}

/** A cached `Intl.NumberFormat` for `locale`. */
export function numberFormat(
  locale: FormatLocale,
  options?: Intl.NumberFormatOptions
): Intl.NumberFormat {
  const cacheKey = key(locale, options);
  let formatter = numberCache.get(cacheKey);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options);
    numberCache.set(cacheKey, formatter);
  }
  return formatter;
}

/** A cached `Intl.DateTimeFormat` for `locale`. */
export function dateTimeFormat(
  locale: FormatLocale,
  options?: Intl.DateTimeFormatOptions
): Intl.DateTimeFormat {
  const cacheKey = key(locale, options);
  let formatter = dateTimeCache.get(cacheKey);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    dateTimeCache.set(cacheKey, formatter);
  }
  return formatter;
}
