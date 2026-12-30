import { afterEach, describe, expect, it } from 'vitest';
import { configureDocumentLocale } from './configure-document-locale.ts';

describe('configureDocumentLocale', () => {
  afterEach(() => {
    document.documentElement.lang = '';
    document.documentElement.dir = '';
  });

  it('sets lang attribute', () => {
    configureDocumentLocale('fr');
    expect(document.documentElement.lang).toBe('fr');
  });

  it('sets dir to ltr for LTR languages', () => {
    configureDocumentLocale('es');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('sets dir to rtl for Arabic', () => {
    configureDocumentLocale('ar');
    expect(document.documentElement.dir).toBe('rtl');
  });

  it('sets dir to rtl for Hebrew', () => {
    configureDocumentLocale('he');
    expect(document.documentElement.dir).toBe('rtl');
  });
});
