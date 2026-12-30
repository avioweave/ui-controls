import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider, useTranslation } from './i18n-context.tsx';
import type { TranslationCatalog } from './translate.ts';

const CATALOG: TranslationCatalog = {
  'en-US': { greeting: 'Hello {name}', farewell: 'Goodbye' },
  es: { greeting: 'Hola {name}' },
};

function Display() {
  const { locale, t, debugMode } = useTranslation();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="greeting">{t('greeting', { name: 'World' })}</span>
      <span data-testid="farewell">{t('farewell')}</span>
      <span data-testid="debug">{String(debugMode)}</span>
    </div>
  );
}

function Switcher() {
  const { setLocale, availableLocales } = useTranslation();
  return (
    <div>
      {availableLocales.map((tag) => (
        <button key={tag} onClick={() => setLocale(tag)}>
          {tag}
        </button>
      ))}
    </div>
  );
}

describe('I18nProvider', () => {
  it('provides translations to children', () => {
    render(
      <I18nProvider catalog={CATALOG} defaultLocale="en-US">
        <Display />
      </I18nProvider>
    );
    expect(screen.getByTestId('greeting')).toHaveTextContent('Hello World');
    expect(screen.getByTestId('farewell')).toHaveTextContent('Goodbye');
  });

  it('resolves the default locale', () => {
    render(
      <I18nProvider catalog={CATALOG} defaultLocale="es">
        <Display />
      </I18nProvider>
    );
    expect(screen.getByTestId('locale')).toHaveTextContent('es');
    expect(screen.getByTestId('greeting')).toHaveTextContent('Hola World');
  });

  it('falls back for missing keys', () => {
    render(
      <I18nProvider catalog={CATALOG} defaultLocale="es">
        <Display />
      </I18nProvider>
    );
    expect(screen.getByTestId('farewell')).toHaveTextContent('Goodbye');
  });

  it('switches locale', async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider catalog={CATALOG} defaultLocale="en-US">
        <Display />
        <Switcher />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: 'es' }));
    expect(screen.getByTestId('greeting')).toHaveTextContent('Hola World');
  });
});

describe('useTranslation', () => {
  it('throws outside provider', () => {
    expect(() => render(<Display />)).toThrow(
      'useTranslation requires an I18nProvider ancestor'
    );
  });
});

const NUMBERING_CATALOG: TranslationCatalog = {
  'en-US': { greeting: 'Hello' },
  ar: { greeting: 'مرحبا' },
  'ar-EG': { greeting: 'مرحبا' },
};

function NumberingDisplay() {
  const { numberingSystem, availableNumberingSystems, formatNumber } =
    useTranslation();
  return (
    <div>
      <span data-testid="system">{numberingSystem}</span>
      <span data-testid="available">
        {availableNumberingSystems.map((e) => e.id).join(',')}
      </span>
      <span data-testid="number">{formatNumber(1234.5)}</span>
      <span data-testid="compact">
        {formatNumber(12345678, { compact: true })}
      </span>
    </div>
  );
}

function NumberingSwitcher() {
  const { setNumberingSystem, setLocale } = useTranslation();
  return (
    <div>
      <button onClick={() => setNumberingSystem('arab')}>arab</button>
      <button onClick={() => setNumberingSystem('nonesuch')}>nonesuch</button>
      <button onClick={() => setNumberingSystem(null)}>auto</button>
      <button onClick={() => setLocale('en-US')}>to-en</button>
      <button onClick={() => setLocale('ar')}>to-ar</button>
    </div>
  );
}

describe('I18nProvider numbering systems', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('defaults to the locale own digit set', () => {
    render(
      <I18nProvider catalog={NUMBERING_CATALOG} defaultLocale="ar-EG">
        <NumberingDisplay />
      </I18nProvider>
    );
    expect(screen.getByTestId('system')).toHaveTextContent('arab');
    expect(screen.getByTestId('number')).toHaveTextContent('١٬٢٣٤٫٥');
  });

  it('lists the alternates available for the locale', () => {
    render(
      <I18nProvider catalog={NUMBERING_CATALOG} defaultLocale="ar">
        <NumberingDisplay />
      </I18nProvider>
    );
    expect(screen.getByTestId('available')).toHaveTextContent('latn,arab');
  });

  it('overrides the digit set and persists the choice', async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider catalog={NUMBERING_CATALOG} defaultLocale="ar">
        <NumberingDisplay />
        <NumberingSwitcher />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: 'arab' }));

    expect(screen.getByTestId('number')).toHaveTextContent('١٬٢٣٤٫٥');
    expect(localStorage.getItem('kglab-numbering-system')).toBe('arab');
  });

  it('restores a stored override on mount', () => {
    localStorage.setItem('kglab-numbering-system', 'arab');
    render(
      <I18nProvider catalog={NUMBERING_CATALOG} defaultLocale="ar">
        <NumberingDisplay />
      </I18nProvider>
    );
    expect(screen.getByTestId('system')).toHaveTextContent('arab');
  });

  it('ignores a stored override the runtime cannot render', () => {
    localStorage.setItem('kglab-numbering-system', 'hansfin');
    render(
      <I18nProvider catalog={NUMBERING_CATALOG} defaultLocale="ar">
        <NumberingDisplay />
      </I18nProvider>
    );
    expect(screen.getByTestId('system')).toHaveTextContent('latn');
  });

  it('rejects an override the runtime cannot render', async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider catalog={NUMBERING_CATALOG} defaultLocale="ar">
        <NumberingDisplay />
        <NumberingSwitcher />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: 'nonesuch' }));

    expect(screen.getByTestId('system')).toHaveTextContent('latn');
    expect(localStorage.getItem('kglab-numbering-system')).toBeNull();
  });

  it('clears the override back to following the locale', async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider catalog={NUMBERING_CATALOG} defaultLocale="ar-EG">
        <NumberingDisplay />
        <NumberingSwitcher />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: 'arab' }));
    await user.click(screen.getByRole('button', { name: 'auto' }));

    expect(screen.getByTestId('system')).toHaveTextContent('arab');
    expect(localStorage.getItem('kglab-numbering-system')).toBeNull();
  });

  it('ignores an override the new locale has no use for, then honours it again on return', async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider catalog={NUMBERING_CATALOG} defaultLocale="ar">
        <NumberingDisplay />
        <NumberingSwitcher />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: 'arab' }));
    expect(screen.getByTestId('system')).toHaveTextContent('arab');

    await user.click(screen.getByRole('button', { name: 'to-en' }));
    expect(screen.getByTestId('system')).toHaveTextContent('latn');
    expect(screen.getByTestId('number')).toHaveTextContent('1,234.5');

    await user.click(screen.getByRole('button', { name: 'to-ar' }));
    expect(screen.getByTestId('system')).toHaveTextContent('arab');
  });

  it('formats compact numbers with the locale own magnitude words', () => {
    render(
      <I18nProvider catalog={NUMBERING_CATALOG} defaultLocale="en-US">
        <NumberingDisplay />
      </I18nProvider>
    );
    expect(screen.getByTestId('compact')).toHaveTextContent('12M');
  });
});
