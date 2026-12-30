// @vitest-environment node
import { describe, expect, it } from 'vitest';
import * as i18n from './index.ts';

describe('i18n barrel', () => {
  it('exports I18nProvider', () => {
    expect(i18n.I18nProvider).toBeDefined();
  });

  it('exports useTranslation', () => {
    expect(i18n.useTranslation).toBeDefined();
  });

  it('exports LanguagePicker', () => {
    expect(i18n.LanguagePicker).toBeDefined();
  });

  it('exports resolveLocale', () => {
    expect(i18n.resolveLocale).toBeDefined();
  });

  it('exports translate', () => {
    expect(i18n.translate).toBeDefined();
  });

  it('exports configureDocumentLocale', () => {
    expect(i18n.configureDocumentLocale).toBeDefined();
  });

  it('exports NumberingSystemPicker', () => {
    expect(i18n.NumberingSystemPicker).toBeDefined();
  });

  it('exports NUMBERING_SYSTEMS', () => {
    expect(i18n.NUMBERING_SYSTEMS).toBeDefined();
  });

  it('exports formatLocalizedNumber', () => {
    expect(i18n.formatLocalizedNumber).toBeDefined();
  });

  it('exports formatHanNumeral', () => {
    expect(i18n.formatHanNumeral).toBeDefined();
  });

  it('exports KNOWN_LOCALES', () => {
    expect(i18n.KNOWN_LOCALES).toBeDefined();
  });
});
