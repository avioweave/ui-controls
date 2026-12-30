import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioCueProvider } from '../audio/audio-cue-provider.tsx';
import { I18nProvider } from './i18n-context.tsx';
import { LanguagePicker } from './language-picker.tsx';
import type { TranslationCatalog } from './translate.ts';

const CATALOG: TranslationCatalog = {
  'en-US': { hello: 'Hello' },
  es: { hello: 'Hola' },
  de: { hello: 'Hallo' },
};

afterEach(() => {
  localStorage.clear();
});

function renderPicker(localeCount = 3) {
  const catalog: TranslationCatalog = {};
  const tags = Object.keys(CATALOG).slice(0, localeCount);
  for (const tag of tags) catalog[tag] = CATALOG[tag]!;
  return render(
    <I18nProvider catalog={catalog} defaultLocale="en-US">
      <LanguagePicker />
    </I18nProvider>
  );
}

describe('LanguagePicker', () => {
  it('renders the trigger with current language', () => {
    renderPicker();
    expect(
      screen.getByRole('button', { name: /English/i })
    ).toBeInTheDocument();
  });

  it('opens a menu when clicked', async () => {
    const user = userEvent.setup();
    renderPicker();

    await user.click(screen.getByRole('button', { name: /English/i }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('changes locale when an option is selected', async () => {
    const user = userEvent.setup();
    renderPicker();

    await user.click(screen.getByRole('button', { name: /English/i }));
    await user.click(screen.getByRole('menuitem', { name: /Español/i }));
    expect(
      screen.getByRole('button', { name: /Español/i })
    ).toBeInTheDocument();
  });

  it('asks the host to schedule a cue only after a locale change commits', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <I18nProvider catalog={CATALOG} defaultLocale="en-US">
          <LanguagePicker />
        </I18nProvider>
      </AudioCueProvider>
    );

    await user.click(screen.getByRole('button', { name: /English/i }));
    await user.click(screen.getByRole('menuitem', { name: /Español/i }));

    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.select' })
    );
  });

  it('does not cue when the locale owner leaves the selection unchanged', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    render(
      <AudioCueProvider onCue={onCue}>
        <I18nProvider catalog={CATALOG} defaultLocale="en-US">
          <LanguagePicker />
        </I18nProvider>
      </AudioCueProvider>
    );

    await user.click(screen.getByRole('button', { name: /English/i }));
    await user.click(screen.getByRole('menuitem', { name: /English/i }));

    expect(onCue).not.toHaveBeenCalled();
  });

  it('renders svg icons for known locales', async () => {
    const user = userEvent.setup();
    renderPicker();
    const trigger = screen.getByRole('button', { name: /language/i });
    await user.click(trigger);
    const icons = document.querySelectorAll('.kglab-language-picker-icon svg');
    expect(icons.length).toBeGreaterThan(0);
  });

  it('opens a dialog when locale count exceeds threshold', async () => {
    const user = userEvent.setup();
    const bigCatalog: TranslationCatalog = {};
    for (let i = 0; i < 8; i++) bigCatalog[`lang-${i}`] = { hello: `Hi ${i}` };
    render(
      <I18nProvider catalog={bigCatalog} defaultLocale="lang-0">
        <LanguagePicker threshold={5} />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: /lang-0/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
  /** `Ctrl+Enter` does not pick a language and `Alt+Escape` does not close. */
  it('leaves a modified press in the dialog to the browser', async () => {
    const user = userEvent.setup();
    const bigCatalog: TranslationCatalog = {};
    for (let i = 0; i < 8; i++) bigCatalog[`lang-${i}`] = { hello: `Hi ${i}` };
    render(
      <I18nProvider catalog={bigCatalog} defaultLocale="lang-0">
        <LanguagePicker threshold={5} />
      </I18nProvider>
    );

    await user.click(screen.getByRole('button', { name: /lang-0/i }));
    const options = screen.getAllByRole('option');
    options[1]!.focus();

    await user.keyboard('{Control>}{Enter}{/Control}');
    await user.keyboard('{Alt>}{Escape}{/Alt}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /lang-0/i })).toBeInTheDocument();
  });
  /** #330: the dialog claimed the focus ring and never touched focus. */
  it('moves focus into the dialog when it opens from the keyboard', async () => {
    const user = userEvent.setup();
    const bigCatalog: TranslationCatalog = {};
    for (let i = 0; i < 8; i++) bigCatalog[`lang-${i}`] = { hello: `Hi ${i}` };
    render(
      <I18nProvider catalog={bigCatalog} defaultLocale="lang-0">
        <LanguagePicker threshold={5} />
      </I18nProvider>
    );

    const trigger = screen.getByRole('button', { name: /lang-0/i });
    trigger.focus();
    await user.click(trigger);

    // Escape below is bound to the backdrop subtree, so a dialog that leaves
    // focus on the trigger cannot be closed from the keyboard at all - the
    // two halves are one defect and this asserts the first.
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Close' })
    );
  });

  it('closes on Escape and gives the trigger its focus back', async () => {
    const user = userEvent.setup();
    const bigCatalog: TranslationCatalog = {};
    for (let i = 0; i < 8; i++) bigCatalog[`lang-${i}`] = { hello: `Hi ${i}` };
    render(
      <I18nProvider catalog={bigCatalog} defaultLocale="lang-0">
        <LanguagePicker threshold={5} />
      </I18nProvider>
    );

    const trigger = screen.getByRole('button', { name: /lang-0/i });
    trigger.focus();
    await user.click(trigger);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });

  it('holds Tab inside the dialog', async () => {
    // `trapsFocus: true` is a claim about this. A layer that sets the flag and
    // traps nothing takes the ring from the ModalDialog it may be open inside,
    // which then stops wrapping Tab on its own account.
    const user = userEvent.setup();
    const bigCatalog: TranslationCatalog = {};
    for (let i = 0; i < 8; i++) bigCatalog[`lang-${i}`] = { hello: `Hi ${i}` };
    render(
      <I18nProvider catalog={bigCatalog} defaultLocale="lang-0">
        <LanguagePicker threshold={5} />
      </I18nProvider>
    );

    const trigger = screen.getByRole('button', { name: /lang-0/i });
    await user.click(trigger);

    const dialog = screen.getByRole('dialog');
    const tabbable = [
      ...dialog.querySelectorAll<HTMLElement>('button, [tabindex="0"]'),
    ];
    // The debug toggle, not the last locale - a wrap asserted from the wrong
    // element passes with no trap at all, because the press it makes is one
    // the browser would have handled the same way.
    tabbable[tabbable.length - 1]!.focus();
    await user.tab();

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Close' })
    );
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(trigger);
  });
});
