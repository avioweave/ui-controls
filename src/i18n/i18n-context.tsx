import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  buildFallbackChain,
  getBrowserLocales,
  resolveLocale,
} from './resolve-locale.ts';
import { translate, type TranslationCatalog } from './translate.ts';
import { configureDocumentLocale } from './configure-document-locale.ts';
import {
  getDefaultNumberingSystem,
  getNumberingSystemsForLocale,
  isNumberingSystemSupported,
  type NumberingSystemEntry,
} from './numbering-systems.ts';
import {
  formatLocalizedNumber,
  type LocalizedNumberOptions,
} from './format-localized-number.ts';

const STORAGE_KEY = 'kglab-locale';
const NUMBERING_STORAGE_KEY = 'kglab-numbering-system';

export type I18nContextValue = {
  locale: string;
  setLocale: (locale: string) => void;
  availableLocales: readonly string[];
  browserLocales: readonly string[];
  t: (key: string, values?: Record<string, string | number>) => string;
  debugMode: boolean;
  setDebugMode: (on: boolean) => void;
  /** Unicode `nu` key the number formatters render digits with. */
  numberingSystem: string;
  /** Pass `null` to go back to following the locale's own default. */
  setNumberingSystem: (numberingSystem: string | null) => void;
  /** Digit sets worth offering for the active locale. */
  availableNumberingSystems: readonly NumberingSystemEntry[];
  /** Format a number in the active locale and digit set. */
  formatNumber: (value: number, options?: LocalizedNumberOptions) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export type I18nProviderProps = {
  catalog: TranslationCatalog;
  defaultLocale?: string;
  children: ReactNode;
};

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* noop */
  }
}

export function I18nProvider(props: I18nProviderProps) {
  const { catalog, defaultLocale, children } = props;

  const availableLocales = useMemo(() => Object.keys(catalog), [catalog]);
  const browserLocales = useMemo(() => getBrowserLocales(), []);

  const [locale, setLocaleRaw] = useState(() => {
    const stored = readStored(STORAGE_KEY);
    if (stored && availableLocales.includes(stored)) return stored;
    if (defaultLocale && availableLocales.includes(defaultLocale))
      return defaultLocale;
    return resolveLocale(browserLocales, availableLocales);
  });

  const [debugMode, setDebugMode] = useState(false);

  // `null` means "follow the locale", so switching languages keeps picking up
  // the right digits until the user overrides them on purpose.
  const [numberingOverride, setNumberingOverride] = useState<string | null>(
    () => {
      const stored = readStored(NUMBERING_STORAGE_KEY);
      return stored && isNumberingSystemSupported(stored) ? stored : null;
    }
  );

  const availableNumberingSystems = useMemo(
    () => getNumberingSystemsForLocale(locale),
    [locale]
  );

  const numberingSystem = useMemo(() => {
    if (
      numberingOverride &&
      availableNumberingSystems.some((e) => e.id === numberingOverride)
    ) {
      return numberingOverride;
    }
    // An override the new locale has no use for is kept in storage but ignored,
    // so returning to the earlier locale restores the choice.
    return getDefaultNumberingSystem(locale);
  }, [numberingOverride, availableNumberingSystems, locale]);

  const setNumberingSystem = useCallback((next: string | null) => {
    if (next !== null && !isNumberingSystemSupported(next)) return;
    setNumberingOverride(next);
    writeStored(NUMBERING_STORAGE_KEY, next);
  }, []);

  const formatNumber = useCallback(
    (value: number, options?: LocalizedNumberOptions) =>
      formatLocalizedNumber(value, locale, { numberingSystem, ...options }),
    [locale, numberingSystem]
  );

  const setLocale = useCallback(
    (next: string) => {
      if (availableLocales.includes(next)) {
        setLocaleRaw(next);
        writeStored(STORAGE_KEY, next);
      }
    },
    [availableLocales]
  );

  useEffect(() => {
    configureDocumentLocale(locale);
  }, [locale]);

  const fallbackChain = useMemo(
    () => buildFallbackChain(locale, browserLocales),
    [locale, browserLocales]
  );

  const t = useCallback(
    (key: string, values?: Record<string, string | number>) =>
      translate(catalog, fallbackChain, key, values, debugMode),
    [catalog, fallbackChain, debugMode]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      availableLocales,
      browserLocales,
      t,
      debugMode,
      setDebugMode,
      numberingSystem,
      setNumberingSystem,
      availableNumberingSystems,
      formatNumber,
    }),
    [
      locale,
      setLocale,
      availableLocales,
      browserLocales,
      t,
      debugMode,
      numberingSystem,
      setNumberingSystem,
      availableNumberingSystems,
      formatNumber,
    ]
  );

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useTranslation requires an I18nProvider ancestor');
  return ctx;
}
