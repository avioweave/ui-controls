import type { ReactNode } from 'react';
import { useId } from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_TOGGLE_ON, CUE_TOGGLE_OFF } from '../audio/audio-cue-names.ts';
import { useCommittedCue } from '../internal/use-committed-cue.ts';
import { Field } from './field.tsx';
import './form.css';

export function CheckboxField(props: {
  label: ReactNode;
  checked: boolean;
  setChecked: (value: boolean) => void;
  hint?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
}) {
  const descriptionId = useId();
  const describedBy = props.error || props.hint ? descriptionId : undefined;
  const propose = useCommittedCue(props.checked, useAudioCue());

  return (
    <Field
      label={props.label}
      descriptionId={descriptionId}
      {...(props.hint ? { hint: props.hint } : {})}
      {...(props.error ? { error: props.error } : {})}
    >
      <input
        className="kglab-field-input"
        type="checkbox"
        checked={props.checked}
        onChange={(event) => {
          // Proposed, not played: the cue waits for `checked` to move.
          propose({
            name: event.target.checked ? CUE_TOGGLE_ON : CUE_TOGGLE_OFF,
          });
          props.setChecked(event.target.checked);
        }}
        disabled={props.disabled}
        aria-describedby={describedBy}
        aria-invalid={props.error ? true : undefined}
      />
    </Field>
  );
}
