export type TranslationMap = Record<string, string>;
export type TranslationCatalog = Record<string, TranslationMap>;

const TAG_PATTERN = /\{(\w+)\}/g;

export function interpolate(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(TAG_PATTERN, (match, key: string) => {
    const val = values[key];
    return val !== undefined ? String(val) : match;
  });
}

export function translate(
  catalog: TranslationCatalog,
  fallbackChain: readonly string[],
  key: string,
  values?: Record<string, string | number>,
  debugMode?: boolean
): string {
  if (debugMode) return key;

  for (const locale of fallbackChain) {
    const map = catalog[locale];
    if (map && key in map) {
      const template = map[key]!;
      return values ? interpolate(template, values) : template;
    }
  }
  return key;
}
