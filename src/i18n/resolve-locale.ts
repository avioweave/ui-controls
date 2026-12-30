export type LocaleDescriptor = {
  tag: string;
  language: string;
  region?: string | undefined;
};

export function parseLocaleTag(tag: string): LocaleDescriptor {
  const normalized = tag.replace(/_/g, '-');
  const parts = normalized.split('-');
  return {
    tag: normalized,
    language: parts[0]!.toLowerCase(),
    region: parts[1]?.toUpperCase(),
  };
}

export function buildFallbackChain(
  tag: string,
  browserLocales?: readonly string[]
): string[] {
  const seen = new Set<string>();
  const chain: string[] = [];

  const add = (t: string) => {
    if (!seen.has(t)) {
      seen.add(t);
      chain.push(t);
    }
  };

  const parsed = parseLocaleTag(tag);
  add(parsed.tag);
  if (parsed.region) add(parsed.language);

  if (browserLocales) {
    for (const bl of browserLocales) {
      const p = parseLocaleTag(bl);
      add(p.tag);
      if (p.region) add(p.language);
    }
  }

  add('en-US');
  add('en');
  return chain;
}

export function resolveLocale(
  preferred: readonly string[],
  available: readonly string[]
): string {
  const availableSet = new Set(available.map((t) => parseLocaleTag(t).tag));

  for (const pref of preferred) {
    const parsed = parseLocaleTag(pref);
    if (availableSet.has(parsed.tag)) return parsed.tag;
    if (parsed.region && availableSet.has(parsed.language))
      return parsed.language;
  }

  if (availableSet.has('en-US')) return 'en-US';
  if (availableSet.has('en')) return 'en';
  return available[0] ?? 'en-US';
}

export function getBrowserLocales(): string[] {
  if (typeof navigator === 'undefined') return ['en-US'];
  return Array.from(navigator.languages ?? [navigator.language ?? 'en-US']);
}
