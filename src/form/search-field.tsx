import { type KeyboardEvent, useCallback, useRef } from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_CLEAR, CUE_SEARCH } from '../audio/audio-cue-names.ts';
import { useCommittedCue } from '../internal/use-committed-cue.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './form.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { isComposingKeyEvent } from '../internal/keyboard-target.ts';

export function SearchField(props: {
  value: string;
  setValue: (value: string) => void;
  onSearch?: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  clearLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const publish = useAudioCue();
  const propose = useCommittedCue(props.value, publish);

  const handleClear = useCallback(() => {
    if (props.disabled || !props.value) return;
    props.setValue('');
    props.onSearch?.('');
    propose({ name: CUE_CLEAR });
    inputRef.current?.focus();
  }, [props.disabled, props.value, props.setValue, props.onSearch, propose]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (props.disabled || hasCommandModifier(event)) return;
      // Mid-composition `Enter` commits the IME candidate and `Escape` cancels
      // it. Searching the half-composed text, or clearing the field, takes a
      // press that was never aimed at this control.
      if (isComposingKeyEvent(event.nativeEvent)) return;
      if (event.key === 'Enter') {
        // Only ours to take when there is something to run. A host `<form>`
        // submits implicitly on `Enter` in a text input, so running the search
        // *and* letting the default through does both on one press. With no
        // `onSearch` the key was never this control's, and the host keeps it.
        if (props.onSearch === undefined) return;
        event.preventDefault();
        props.onSearch(props.value);
        publish({ name: CUE_SEARCH });
      } else if (event.key === 'Escape' && props.value) {
        event.preventDefault();
        // `preventDefault` stops the browser; it does not stop the handlers
        // above. A `ModalDialog` listens on `window`, so without this the one
        // press clears the field *and* closes the dialog around it. An empty
        // field does not reach here, and that press is the dialog's.
        event.stopPropagation();
        handleClear();
      }
    },
    [props.value, props.onSearch, handleClear, publish]
  );

  return (
    <div
      className={joinClassNames('kglab-search-field', props.className)}
      role="search"
    >
      <span className="kglab-search-field-icon" aria-hidden="true">
        ⌕
      </span>
      <input
        ref={inputRef}
        className="kglab-field-input kglab-search-field-input"
        type="search"
        role="searchbox"
        value={props.value}
        onChange={(event) => props.setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={props.placeholder}
        aria-label={props.ariaLabel ?? 'Search'}
        disabled={props.disabled}
      />
      {props.value ? (
        <button
          type="button"
          className="kglab-search-field-clear"
          onClick={handleClear}
          disabled={props.disabled}
          aria-label={props.clearLabel ?? 'Clear search'}
          tabIndex={-1}
        >
          ✕
        </button>
      ) : null}
    </div>
  );
}
