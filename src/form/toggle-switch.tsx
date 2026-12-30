import type { ReactNode } from 'react';
import { useId } from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_TOGGLE_ON, CUE_TOGGLE_OFF } from '../audio/audio-cue-names.ts';
import { useCommittedCue } from '../internal/use-committed-cue.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './form.css';

export function ToggleSwitch(props: {
  label: ReactNode;
  checked: boolean;
  setChecked: (value: boolean) => void;
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const descriptionId = useId();
  const describedBy = props.hint ? descriptionId : undefined;
  const propose = useCommittedCue(props.checked, useAudioCue());

  return (
    <div
      className={joinClassNames(
        'kglab-field kglab-toggle-field',
        props.disabled ? 'kglab-toggle-disabled' : undefined,
        props.className
      )}
    >
      <label className="kglab-field-control kglab-toggle-control">
        <span className="kglab-field-label">{props.label}</span>
        <button
          type="button"
          role="switch"
          aria-checked={props.checked}
          aria-describedby={describedBy}
          disabled={props.disabled}
          className={joinClassNames(
            'kglab-toggle-track',
            props.checked ? 'kglab-toggle-on' : undefined
          )}
          onClick={() => {
            // Proposed, not played: the cue waits for `checked` to move.
            propose({ name: props.checked ? CUE_TOGGLE_OFF : CUE_TOGGLE_ON });
            props.setChecked(!props.checked);
          }}
        >
          <span className="kglab-toggle-thumb" />
        </button>
      </label>
      {props.hint ? (
        <small className="kglab-field-hint" id={descriptionId}>
          {props.hint}
        </small>
      ) : null}
    </div>
  );
}
