/**
 * Locale-aware digit sets.
 *
 * Several languages this package ships are written with more than one set of
 * digits. Arabic is the clearest case: `ar` resolves to Western digits in
 * current CLDR data, while `ar-EG` resolves to Eastern Arabic-Indic ones, and
 * readers of either region routinely see both. Picking one for the user is
 * wrong often enough that the digit set has to be selectable.
 */

export type NumberingSystemEntry = {
  /** Unicode `nu` key, e.g. `arab`. Usable as `-u-nu-<id>` in a locale tag. */
  id: string;
  /** Name in the script's own digits and language. */
  nativeName: string;
  englishName: string;
  /** The ten digits, zero first. Rendered as a sample in pickers. */
  digits: string;
};

/**
 * Decimal numbering systems relevant to the locales this package ships.
 *
 * Deliberately not every system ICU knows: a picker listing 78 scripts helps
 * nobody. Entries are ordered by how widely the digits are read.
 */
export const NUMBERING_SYSTEMS: readonly NumberingSystemEntry[] = [
  {
    id: 'latn',
    nativeName: 'Western digits',
    englishName: 'Western (Hindu-Arabic)',
    digits: '0123456789',
  },
  {
    id: 'arab',
    nativeName: 'الأرقام العربية',
    englishName: 'Eastern Arabic-Indic',
    digits: '٠١٢٣٤٥٦٧٨٩',
  },
  {
    id: 'arabext',
    nativeName: 'ارقام فارسی',
    englishName: 'Extended Arabic-Indic (Persian, Urdu)',
    digits: '۰۱۲۳۴۵۶۷۸۹',
  },
  {
    id: 'deva',
    nativeName: 'देवनागरी अंक',
    englishName: 'Devanagari',
    digits: '०१२३४५६७८९',
  },
  {
    id: 'beng',
    nativeName: 'বাংলা সংখ্যা',
    englishName: 'Bengali',
    digits: '০১২৩৪৫৬৭৮৯',
  },
  {
    id: 'hanidec',
    nativeName: '漢字数字',
    englishName: 'Han decimal',
    digits: '〇一二三四五六七八九',
  },
  {
    id: 'fullwide',
    nativeName: '全角数字',
    englishName: 'Full-width',
    digits: '０１２３４５６７８９',
  },
  {
    id: 'thai',
    nativeName: 'เลขไทย',
    englishName: 'Thai',
    digits: '๐๑๒๓๔๕๖๗๘๙',
  },
] as const satisfies readonly NumberingSystemEntry[];

const BY_ID = new Map(NUMBERING_SYSTEMS.map((entry) => [entry.id, entry]));

export function getNumberingSystem(id: string): NumberingSystemEntry {
  return (
    BY_ID.get(id) ?? {
      id,
      nativeName: id,
      englishName: id,
      digits: '',
    }
  );
}

const supportCache = new Map<string, boolean>();

/**
 * Whether `Intl.NumberFormat` actually renders digits from `id`.
 *
 * A `-u-nu-` key the runtime does not implement is not an error: the request is
 * dropped and Western digits come back. That is how every *algorithmic* system
 * behaves — `hans`, `hansfin`, `hant`, `hantfin`, `taml`, `roman` and friends
 * spell numbers out rather than mapping digit-for-digit, and
 * `Intl.NumberFormat` only implements the decimal ones. Asking for Chinese
 * financial numerals through this option silently yields `1234`, so the only
 * safe test is to format a known value and look at the result.
 */
export function isNumberingSystemSupported(id: string): boolean {
  const cached = supportCache.get(id);
  if (cached !== undefined) return cached;

  let supported: boolean;
  try {
    const formatter = new Intl.NumberFormat(`en-u-nu-${id}`, {
      useGrouping: false,
    });
    // `resolvedOptions()` reports the requested key even when the runtime fell
    // back, so compare rendered output against the Western baseline instead.
    supported =
      formatter.resolvedOptions().numberingSystem === id &&
      (id === 'latn' || formatter.format(1234567890) !== '1234567890');
  } catch {
    supported = false;
  }

  supportCache.set(id, supported);
  return supported;
}

/** Catalog entries the current runtime can actually render. */
export function listSupportedNumberingSystems(): NumberingSystemEntry[] {
  return NUMBERING_SYSTEMS.filter((entry) =>
    isNumberingSystemSupported(entry.id)
  );
}

/** The digit set `locale` resolves to with no explicit `nu` key. */
export function getDefaultNumberingSystem(locale: string): string {
  try {
    return new Intl.NumberFormat(locale).resolvedOptions().numberingSystem;
  } catch {
    return 'latn';
  }
}

/**
 * Digit sets worth offering for `locale`: its own default, whatever CLDR lists
 * as alternates for the language, and Western digits as a universal fallback.
 */
export function getNumberingSystemsForLocale(
  locale: string
): NumberingSystemEntry[] {
  const ordered: string[] = [getDefaultNumberingSystem(locale)];

  for (const id of getLocaleAlternates(locale)) ordered.push(id);
  ordered.push('latn');

  const seen = new Set<string>();
  const entries: NumberingSystemEntry[] = [];
  for (const id of ordered) {
    if (seen.has(id) || !isNumberingSystemSupported(id)) continue;
    seen.add(id);
    entries.push(getNumberingSystem(id));
  }
  return entries;
}

/**
 * Alternate digit sets by language, beyond that language's CLDR default.
 *
 * CLDR records these as `otherNumberingSystems`, which `Intl` does not expose,
 * so the mapping is spelled out for the languages this package ships.
 */
const LOCALE_ALTERNATES: Record<string, readonly string[]> = {
  ar: ['arab', 'latn'],
  fa: ['arabext', 'latn'],
  ur: ['arabext', 'latn'],
  ps: ['arabext', 'latn'],
  hi: ['deva', 'latn'],
  mr: ['deva', 'latn'],
  ne: ['deva', 'latn'],
  bn: ['beng', 'latn'],
  th: ['thai', 'latn'],
  zh: ['hanidec', 'latn'],
  ja: ['fullwide', 'hanidec', 'latn'],
};

function getLocaleAlternates(locale: string): readonly string[] {
  const language = locale.replace(/_/g, '-').split('-')[0]!.toLowerCase();
  return LOCALE_ALTERNATES[language] ?? [];
}

/**
 * A locale tag carrying `numberingSystem` as a `-u-nu-` extension.
 *
 * Passing the key through the tag rather than the options bag keeps one string
 * to cache formatters by, and unsupported keys degrade the same way either way.
 */
export function withNumberingSystem(
  locale: string,
  numberingSystem?: string
): string {
  if (!numberingSystem) return locale;
  const base = locale.replace(/_/g, '-');
  // An existing `-u-` extension would collide with an appended one.
  if (base.includes('-u-')) return base;
  return `${base}-u-nu-${numberingSystem}`;
}
