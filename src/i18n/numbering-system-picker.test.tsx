import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioCueProvider } from '../audio/audio-cue-provider.tsx';
import { I18nProvider, useTranslation } from './i18n-context.tsx';
import { NumberingSystemPicker } from './numbering-system-picker.tsx';
import type { TranslationCatalog } from './translate.ts';

const CATALOG: TranslationCatalog = {
  'en-US': { greeting: 'Hello' },
  ar: { greeting: 'مرحبا' },
};

function Readout() {
  const { numberingSystem, formatNumber } = useTranslation();
  return (
    <>
      <span data-testid="system">{numberingSystem}</span>
      <span data-testid="sample">{formatNumber(1234)}</span>
    </>
  );
}

function setup(locale: string) {
  return render(
    <I18nProvider catalog={CATALOG} defaultLocale={locale}>
      <NumberingSystemPicker />
      <Readout />
    </I18nProvider>
  );
}

afterEach(() => {
  localStorage.clear();
});

describe('NumberingSystemPicker', () => {
  it('renders nothing when the locale has a single digit set', () => {
    const { container } = setup('en-US');
    expect(container.querySelector('.kglab-numbering-picker')).toBeNull();
  });

  it('renders a trigger for a locale with alternates', () => {
    setup('ar');
    expect(screen.getByRole('button', { name: /Digits:/ })).toBeInTheDocument();
  });

  it('opens a menu listing each digit set with a sample', async () => {
    const user = userEvent.setup();
    setup('ar');

    await user.click(screen.getByRole('button', { name: /Digits:/ }));

    const items = screen.getAllByRole('menuitem');
    // Two digit sets plus the "match the language" entry.
    expect(items).toHaveLength(3);
    expect(
      screen.getByRole('menuitem', { name: /١٬٢٣٤٬٥٦٧٫٨٩/ })
    ).toBeInTheDocument();
  });

  it('switches the digit set numbers render in', async () => {
    const user = userEvent.setup();
    setup('ar');

    expect(screen.getByTestId('sample')).toHaveTextContent('1,234');

    await user.click(screen.getByRole('button', { name: /Digits:/ }));
    await user.click(screen.getByRole('menuitem', { name: /١٬٢٣٤/ }));

    expect(screen.getByTestId('system')).toHaveTextContent('arab');
    expect(screen.getByTestId('sample')).toHaveTextContent('١٬٢٣٤');
  });

  it('asks the host to schedule a cue only after a digit-set change commits', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <I18nProvider catalog={CATALOG} defaultLocale="ar">
          <NumberingSystemPicker />
        </I18nProvider>
      </AudioCueProvider>
    );

    await user.click(screen.getByRole('button', { name: /Digits:/ }));
    await user.click(screen.getByRole('menuitem', { name: /١٬٢٣٤/ }));

    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.select' })
    );
  });

  it('does not cue when the digit-set owner leaves the selection unchanged', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <I18nProvider catalog={CATALOG} defaultLocale="ar">
          <NumberingSystemPicker />
        </I18nProvider>
      </AudioCueProvider>
    );

    await user.click(screen.getByRole('button', { name: /Digits:/ }));
    await user.click(screen.getByRole('menuitem', { name: /1,234,567\.89/ }));

    expect(onCue).not.toHaveBeenCalled();
  });

  it('closes the menu after a selection', async () => {
    const user = userEvent.setup();
    setup('ar');

    await user.click(screen.getByRole('button', { name: /Digits:/ }));
    await user.click(screen.getByRole('menuitem', { name: /١٬٢٣٤/ }));

    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('marks the active entry', async () => {
    const user = userEvent.setup();
    setup('ar');

    await user.click(screen.getByRole('button', { name: /Digits:/ }));

    const active = screen.getByRole('menuitem', { name: /1,234,567\.89/ });
    expect(active).toHaveAttribute('aria-current', 'true');
  });

  it('returns to following the locale', async () => {
    const user = userEvent.setup();
    setup('ar');

    await user.click(screen.getByRole('button', { name: /Digits:/ }));
    await user.click(screen.getByRole('menuitem', { name: /١٬٢٣٤/ }));
    expect(screen.getByTestId('system')).toHaveTextContent('arab');

    await user.click(screen.getByRole('button', { name: /Digits:/ }));
    await user.click(
      screen.getByRole('menuitem', { name: 'Match the language' })
    );

    expect(screen.getByTestId('system')).toHaveTextContent('latn');
  });

  it('accepts custom labels', async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider catalog={CATALOG} defaultLocale="ar">
        <NumberingSystemPicker label="الأرقام" autoLabel="تلقائي" />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: /الأرقام:/ }));
    expect(
      screen.getByRole('menuitem', { name: 'تلقائي' })
    ).toBeInTheDocument();
  });

  it('hides the auto entry when asked', async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider catalog={CATALOG} defaultLocale="ar">
        <NumberingSystemPicker hideAutoOption />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: /Digits:/ }));
    expect(screen.getAllByRole('menuitem')).toHaveLength(2);
  });

  it('previews a caller-supplied sample value', async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider catalog={CATALOG} defaultLocale="ar">
        <NumberingSystemPicker sampleValue={42} />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: /Digits:/ }));
    expect(screen.getByRole('menuitem', { name: /٤٢/ })).toBeInTheDocument();
  });

  it('toggles the menu closed from the trigger', async () => {
    const user = userEvent.setup();
    setup('ar');

    const trigger = screen.getByRole('button', { name: /Digits:/ });
    await user.click(trigger);
    expect(screen.getByRole('menu')).toBeInTheDocument();

    await user.click(trigger);
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
