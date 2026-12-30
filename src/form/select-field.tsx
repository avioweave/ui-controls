import type { ReactNode } from 'react';
import { useId } from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_SELECT } from '../audio/audio-cue-names.ts';
import { useCommittedCue } from '../internal/use-committed-cue.ts';
import { Field } from './field.tsx';
import './form.css';

export function SelectField<T extends string>(props: {
  label: ReactNode;
  value: T;
  setValue: (value: T) => void;
  options: readonly { value: T; label: string }[];
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
}) {
  const descriptionId = useId();
  const describedBy = props.error || props.hint ? descriptionId : undefined;
  const propose = useCommittedCue(props.value, useAudioCue());
  return (
    <Field
      label={props.label}
      descriptionId={descriptionId}
      {...(props.hint ? { hint: props.hint } : {})}
      {...(props.error ? { error: props.error } : {})}
      {...(props.required ? { required: props.required } : {})}
    >
      <select
        className="kglab-field-select"
        value={props.value}
        onChange={(event) => {
          propose({ name: CUE_SELECT });
          props.setValue(event.target.value as T);
        }}
        disabled={props.disabled}
        aria-describedby={describedBy}
        aria-invalid={props.error ? true : undefined}
        aria-required={props.required ? true : undefined}
      >
        {props.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function toSelectOptions<T extends string>(
  values: readonly T[],
  getLabel: (value: T) => string = (value) => value
) {
  return values.map((value) => ({
    value,
    label: getLabel(value),
  }));
}
