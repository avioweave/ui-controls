import { parseLocaleTag } from './resolve-locale.ts';

const RTL_LANGUAGES = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'yi', 'ku']);

export function configureDocumentLocale(locale: string) {
  if (typeof document === 'undefined') return;
  const { language } = parseLocaleTag(locale);
  document.documentElement.lang = locale;
  document.documentElement.dir = RTL_LANGUAGES.has(language) ? 'rtl' : 'ltr';
}
