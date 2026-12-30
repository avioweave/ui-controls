import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { enterDismissable } from '../internal/dismiss-stack.ts';
import { trapTabFocus } from '../internal/trap-tab-focus.ts';
import { useReturnedFocus } from '../internal/use-returned-focus.ts';
import { getLocaleDisplay, type LocaleEntry } from './locale-display.ts';
import { useTranslation } from './i18n-context.tsx';
import './i18n.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { isComposingKeyEvent } from '../internal/keyboard-target.ts';
import { CUE_SELECT } from '../audio/audio-cue-names.ts';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { useCommittedCue } from '../internal/use-committed-cue.ts';

const DIALOG_THRESHOLD = 6;

export type LanguagePickerProps = {
  threshold?: number;
  renderTrigger?: (props: {
    locale: string;
    emoji?: string | undefined;
    onClick: () => void;
  }) => ReactNode;
};

export function LanguagePicker(props: LanguagePickerProps) {
  const { threshold = DIALOG_THRESHOLD, renderTrigger } = props;
  const { locale, setLocale, availableLocales, debugMode, setDebugMode } =
    useTranslation();
  const [open, setOpen] = useState(false);
  const current = getLocaleDisplay(locale);
  const propose = useCommittedCue(locale, useAudioCue());

  const handleSelect = useCallback(
    (tag: string) => {
      if (tag === '__debug__') {
        setDebugMode(!debugMode);
      } else {
        propose({ name: CUE_SELECT });
        setLocale(tag);
      }
      setOpen(false);
    },
    [setLocale, debugMode, setDebugMode, propose]
  );

  const trigger = renderTrigger ? (
    renderTrigger({
      locale,
      emoji: current.emoji,
      onClick: () => setOpen((v) => !v),
    })
  ) : (
    <button
      type="button"
      className="kglab-language-picker-trigger"
      onClick={() => setOpen((v) => !v)}
      aria-label={`Language: ${current.nativeName}`}
      aria-expanded={open}
      aria-haspopup={availableLocales.length > threshold ? 'dialog' : 'menu'}
    >
      <span className="kglab-language-picker-emoji" aria-hidden="true">
        {current.svg ? (
          <span dangerouslySetInnerHTML={{ __html: current.svg }} />
        ) : (
          (current.emoji ?? '🌐')
        )}
      </span>
      <span className="kglab-language-picker-label">{current.nativeName}</span>
    </button>
  );

  const entries = availableLocales.map((tag) => getLocaleDisplay(tag));

  const useDialog = entries.length > threshold;

  return (
    <div className="kglab-language-picker">
      {trigger}
      {open && !useDialog ? (
        <LanguageMenu
          entries={entries}
          activeTag={locale}
          debugMode={debugMode}
          onSelect={handleSelect}
          onClose={() => setOpen(false)}
        />
      ) : null}
      {open && useDialog ? (
        <LanguageDialog
          entries={entries}
          activeTag={locale}
          debugMode={debugMode}
          onSelect={handleSelect}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
}

function LanguageMenu(props: {
  entries: LocaleEntry[];
  activeTag: string;
  debugMode: boolean;
  onSelect: (tag: string) => void;
  onClose: () => void;
}) {
  return (
    <ul
      role="menu"
      className="kglab-language-picker-menu"
      aria-label="Select language"
    >
      {props.entries.map((entry) => (
        <li key={entry.tag} role="none">
          <button
            type="button"
            role="menuitem"
            className="kglab-language-picker-option"
            aria-current={entry.tag === props.activeTag ? 'true' : undefined}
            onClick={() => props.onSelect(entry.tag)}
          >
            <LocaleIcon entry={entry} />
            <span>{entry.nativeName}</span>
            {entry.nativeName !== entry.englishName ? (
              <span className="kglab-language-picker-english">
                {entry.englishName}
              </span>
            ) : null}
          </button>
        </li>
      ))}
      <li role="none">
        <button
          type="button"
          role="menuitem"
          className="kglab-language-picker-option kglab-language-picker-debug"
          aria-pressed={props.debugMode}
          onClick={() => props.onSelect('__debug__')}
        >
          🔧 Debug keys {props.debugMode ? '(on)' : '(off)'}
        </button>
      </li>
    </ul>
  );
}

function LanguageDialog(props: {
  entries: LocaleEntry[];
  activeTag: string;
  debugMode: boolean;
  onSelect: (tag: string) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const layerRef = useRef<ReturnType<typeof enterDismissable> | null>(null);

  // The picker is only ever the whole page's dialog, but a tooltip on one of
  // its options is a layer on top of it, and Escape belongs to whichever of
  // the two the user is looking at.
  useEffect(() => {
    const element = dialogRef.current;
    if (element === null) return;

    const layer = enterDismissable(element, { trapsFocus: true });
    layerRef.current = layer;
    return () => {
      layer.release();
      layerRef.current = null;
    };
  }, []);

  // Focus comes in and goes back out again. Without the first half the Escape
  // handler below is unreachable from the keyboard - it is bound to a subtree
  // focus never enters - so opening this from the trigger produced a dialog
  // that could not be closed without a mouse (#330).
  useReturnedFocus(closeRef);

  // `trapsFocus: true` above is a claim about this listener. A layer that sets
  // the flag and traps nothing takes the ring away from the ModalDialog it may
  // be open inside, which then stops wrapping Tab on its own account.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Tab belongs to the IME while a candidate window is up, the same way
      // it does in `ModalDialog`.
      if (isComposingKeyEvent(event)) return;
      if (event.key !== 'Tab' || hasCommandModifier(event)) return;
      const element = dialogRef.current;
      if (element === null) return;
      if (layerRef.current?.isTopmostTrap() === false) return;
      trapTabFocus(event, element);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div
      className="kglab-language-picker-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
      onKeyDown={(e) => {
        if (hasCommandModifier(e)) return;
        if (e.key !== 'Escape') return;
        if (layerRef.current?.isTopmost() === false) return;
        props.onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-label="Select language"
        className="kglab-language-picker-dialog"
      >
        <div className="kglab-language-picker-dialog-header">
          <span>Select Language</span>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close"
            className="kglab-language-picker-close"
            onClick={props.onClose}
          >
            ×
          </button>
        </div>
        <ul
          className="kglab-language-picker-dialog-list"
          role="listbox"
          aria-label="Languages"
        >
          {props.entries.map((entry) => (
            <li
              key={entry.tag}
              role="option"
              aria-selected={entry.tag === props.activeTag}
              className="kglab-language-picker-option"
              onClick={() => props.onSelect(entry.tag)}
              onKeyDown={(e) => {
                if (hasCommandModifier(e)) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  props.onSelect(entry.tag);
                }
              }}
              tabIndex={0}
            >
              <LocaleIcon entry={entry} />
              <span>{entry.nativeName}</span>
              {entry.nativeName !== entry.englishName ? (
                <span className="kglab-language-picker-english">
                  {entry.englishName}
                </span>
              ) : null}
              {entry.tag === props.activeTag ? (
                <span aria-hidden="true" style={{ marginInlineStart: 'auto' }}>
                  ✓
                </span>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="kglab-language-picker-dialog-footer">
          <button
            type="button"
            className="kglab-language-picker-option kglab-language-picker-debug"
            aria-pressed={props.debugMode}
            onClick={() => props.onSelect('__debug__')}
          >
            🔧 Debug keys {props.debugMode ? '(on)' : '(off)'}
          </button>
        </div>
      </div>
    </div>
  );
}

function LocaleIcon(props: { entry: LocaleEntry }) {
  const { entry } = props;
  if (entry.svg) {
    return (
      <span
        className="kglab-language-picker-icon"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: entry.svg }}
      />
    );
  }
  if (entry.emoji) {
    return <span aria-hidden="true">{entry.emoji}</span>;
  }
  return null;
}
