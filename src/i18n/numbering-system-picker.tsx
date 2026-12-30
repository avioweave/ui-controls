import { useCallback, useId, useState } from 'react';
import { useTranslation } from './i18n-context.tsx';
import { formatLocalizedNumber } from './format-localized-number.ts';
import { CUE_SELECT } from '../audio/audio-cue-names.ts';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { useCommittedCue } from '../internal/use-committed-cue.ts';
import './i18n.css';

const SAMPLE_VALUE = 1234567.89;

export type NumberingSystemPickerProps = {
  /** Heading text. Consumers supply a translated string; the default is English, matching `LanguagePicker`. */
  label?: string;
  /** Text of the "follow the language" entry. */
  autoLabel?: string;
  /** Value previewed beside each option. */
  sampleValue?: number;
  /** Hide the "follow the language" entry, forcing an explicit digit set. */
  hideAutoOption?: boolean;
};

/**
 * Digit-set selector for locales written with more than one.
 *
 * Renders nothing when the active locale only has one usable digit set, so it
 * is safe to mount unconditionally beside a `LanguagePicker`.
 */
export function NumberingSystemPicker(props: NumberingSystemPickerProps) {
  const {
    numberingSystem,
    setNumberingSystem,
    availableNumberingSystems,
    locale,
  } = useTranslation();
  const [open, setOpen] = useState(false);
  const labelId = useId();
  const propose = useCommittedCue(numberingSystem, useAudioCue());

  const handleSelect = useCallback(
    (id: string | null) => {
      propose({ name: CUE_SELECT });
      setNumberingSystem(id);
      setOpen(false);
    },
    [setNumberingSystem, propose]
  );

  if (availableNumberingSystems.length < 2) return null;

  const sampleValue = props.sampleValue ?? SAMPLE_VALUE;
  const label = props.label ?? 'Digits';
  const active = availableNumberingSystems.find(
    (entry) => entry.id === numberingSystem
  );

  return (
    <div className="kglab-numbering-picker">
      <button
        type="button"
        className="kglab-language-picker-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${label}: ${active?.englishName ?? numberingSystem}`}
      >
        <span className="kglab-numbering-picker-sample" aria-hidden="true">
          {formatLocalizedNumber(123, locale, {
            numberingSystem,
            useGrouping: false,
          })}
        </span>
        <span className="kglab-language-picker-label">
          {active?.nativeName ?? numberingSystem}
        </span>
      </button>
      {open ? (
        <ul
          role="menu"
          className="kglab-language-picker-menu"
          aria-labelledby={labelId}
        >
          <li id={labelId} className="kglab-numbering-picker-heading">
            {label}
          </li>
          {availableNumberingSystems.map((entry) => (
            <li key={entry.id} role="none">
              <button
                type="button"
                role="menuitem"
                className="kglab-language-picker-option"
                aria-current={entry.id === numberingSystem ? 'true' : undefined}
                onClick={() => handleSelect(entry.id)}
              >
                <span className="kglab-numbering-picker-sample">
                  {formatLocalizedNumber(sampleValue, locale, {
                    numberingSystem: entry.id,
                  })}
                </span>
                <span className="kglab-language-picker-english">
                  {entry.nativeName}
                </span>
              </button>
            </li>
          ))}
          <li role="none">
            <button
              type="button"
              role="menuitem"
              className="kglab-language-picker-option kglab-language-picker-debug"
              onClick={() => handleSelect(null)}
              hidden={props.hideAutoOption}
            >
              {props.autoLabel ?? 'Match the language'}
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
