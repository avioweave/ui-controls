import { type ReactNode, useId } from 'react';
import {
  keepNumberDraft,
  keepTextDraft,
  useOwnedDraft,
} from '../internal/use-owned-draft.ts';
import { Field } from './field.tsx';
import './form.css';

export function SeedField(props: {
  label?: ReactNode;
  value: number | string;
  setValue: (value: number | string) => void;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  inputType?: 'number' | 'text';
  disabled?: boolean;
}) {
  const descriptionId = useId();
  const describedBy = props.error || props.hint ? descriptionId : undefined;
  const type = props.inputType ?? 'number';
  const [raw, setRaw] = useOwnedDraft(props.value, String, (draft, value) =>
    type === 'number'
      ? keepNumberDraft(draft, Number(value))
      : keepTextDraft(draft, String(value))
  );

  return (
    <Field
      label={props.label ?? 'Seed'}
      descriptionId={descriptionId}
      {...(props.hint ? { hint: props.hint } : {})}
      {...(props.error ? { error: props.error } : {})}
      {...(props.required ? { required: props.required } : {})}
    >
      <input
        className="kglab-field-input"
        type={type}
        value={raw}
        onChange={(event) => {
          const text = event.target.value;
          setRaw(text);
          if (type === 'number') {
            if (text !== '') {
              const n = Number(text);
              if (Number.isFinite(n)) {
                props.setValue(n);
              }
            }
          } else {
            props.setValue(text);
          }
        }}
        disabled={props.disabled}
        aria-describedby={describedBy}
        aria-invalid={props.error ? true : undefined}
        aria-required={props.required ? true : undefined}
      />
    </Field>
  );
}
