// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  buildFallbackChain,
  getBrowserLocales,
  parseLocaleTag,
  resolveLocale,
} from './resolve-locale.ts';

describe('parseLocaleTag', () => {
  it('parses language-only tag', () => {
    expect(parseLocaleTag('es')).toEqual({
      tag: 'es',
      language: 'es',
      region: undefined,
    });
  });

  it('parses language-region tag', () => {
    expect(parseLocaleTag('en-US')).toEqual({
      tag: 'en-US',
      language: 'en',
      region: 'US',
    });
  });

  it('normalizes underscores to hyphens', () => {
    expect(parseLocaleTag('zh_CN')).toEqual({
      tag: 'zh-CN',
      language: 'zh',
      region: 'CN',
    });
  });

  it('lowercases language and uppercases region', () => {
    expect(parseLocaleTag('FR-fr')).toEqual({
      tag: 'FR-fr',
      language: 'fr',
      region: 'FR',
    });
  });
});

describe('buildFallbackChain', () => {
  it('includes region, language, and en-US for non-English', () => {
    expect(buildFallbackChain('es-MX')).toEqual(['es-MX', 'es', 'en-US', 'en']);
  });

  it('does not duplicate en-US for en-US input', () => {
    expect(buildFallbackChain('en-US')).toEqual(['en-US', 'en']);
  });

  it('adds en-US for en-GB', () => {
    expect(buildFallbackChain('en-GB')).toEqual(['en-GB', 'en', 'en-US']);
  });

  it('handles language-only non-English', () => {
    expect(buildFallbackChain('ja')).toEqual(['ja', 'en-US', 'en']);
  });

  it('handles bare en', () => {
    expect(buildFallbackChain('en')).toEqual(['en', 'en-US']);
  });

  it('includes browser locales as secondary fallbacks', () => {
    expect(buildFallbackChain('ko', ['ko', 'es', 'en-US'])).toEqual([
      'ko',
      'es',
      'en-US',
      'en',
    ]);
  });

  it('deduplicates primary locale from browser list', () => {
    expect(buildFallbackChain('es', ['es', 'fr'])).toEqual([
      'es',
      'fr',
      'en-US',
      'en',
    ]);
  });

  it('expands browser locale regions in fallback', () => {
    expect(buildFallbackChain('ko', ['ko', 'es-MX'])).toEqual([
      'ko',
      'es-MX',
      'es',
      'en-US',
      'en',
    ]);
  });
});

describe('resolveLocale', () => {
  const available = ['en-US', 'es', 'de', 'ja'];

  it('matches exact locale', () => {
    expect(resolveLocale(['ja'], available)).toBe('ja');
  });

  it('falls back from region to language', () => {
    expect(resolveLocale(['es-MX'], available)).toBe('es');
  });

  it('falls back to en-US when no match', () => {
    expect(resolveLocale(['ko'], available)).toBe('en-US');
  });

  it('respects preference order', () => {
    expect(resolveLocale(['ko', 'de'], available)).toBe('de');
  });

  it('returns first available when nothing matches', () => {
    expect(resolveLocale(['ko'], ['fr', 'it'])).toBe('fr');
  });
});

describe('getBrowserLocales', () => {
  it('returns an array', () => {
    expect(Array.isArray(getBrowserLocales())).toBe(true);
  });
});
