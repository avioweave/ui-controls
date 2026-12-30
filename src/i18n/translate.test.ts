// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  interpolate,
  translate,
  type TranslationCatalog,
} from './translate.ts';

describe('interpolate', () => {
  it('replaces tagged values', () => {
    expect(
      interpolate('Hello {name}, you have {count} items', {
        name: 'Ada',
        count: 3,
      })
    ).toBe('Hello Ada, you have 3 items');
  });

  it('preserves unmatched tags', () => {
    expect(interpolate('{greeting} {unknown}', { greeting: 'Hi' })).toBe(
      'Hi {unknown}'
    );
  });

  it('returns template unchanged when no tags', () => {
    expect(interpolate('No tags here', { x: 1 })).toBe('No tags here');
  });
});

describe('translate', () => {
  const catalog: TranslationCatalog = {
    'en-US': { greeting: 'Hello', farewell: 'Goodbye' },
    es: { greeting: 'Hola' },
  };

  it('resolves from first matching locale in chain', () => {
    expect(translate(catalog, ['es', 'en-US'], 'greeting')).toBe('Hola');
  });

  it('falls back along the chain', () => {
    expect(translate(catalog, ['es', 'en-US'], 'farewell')).toBe('Goodbye');
  });

  it('returns the key when not found', () => {
    expect(translate(catalog, ['es', 'en-US'], 'missing')).toBe('missing');
  });

  it('interpolates values', () => {
    const cat: TranslationCatalog = {
      en: { msg: '{count} items left' },
    };
    expect(translate(cat, ['en'], 'msg', { count: 5 })).toBe('5 items left');
  });

  it('returns the key in debug mode', () => {
    expect(translate(catalog, ['en-US'], 'greeting', undefined, true)).toBe(
      'greeting'
    );
  });
});
