import { type ReactNode, useId } from 'react';
import { keepNumberDraft, useOwnedDraft } from '../internal/use-owned-draft.ts';
import { Field } from './field.tsx';
import './form.css';

export function NumberField(props: {
  label: ReactNode;
  value: number;
  setValue: (value: number) => void;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number | 'any';
  disabled?: boolean;
}) {
  const descriptionId = useId();
  const describedBy = props.error || props.hint ? descriptionId : undefined;
  const [raw, setRaw] = useOwnedDraft(props.value, String, keepNumberDraft);

  return (
    <Field
      label={props.label}
      descriptionId={descriptionId}
      {...(props.hint ? { hint: props.hint } : {})}
      {...(props.error ? { error: props.error } : {})}
      {...(props.required ? { required: props.required } : {})}
    >
      <input
        className="kglab-field-input"
        type="number"
        value={raw}
        onChange={(event) => {
          const text = event.target.value;
          setRaw(text);
          if (text !== '') {
            const n = Number(text);
            if (Number.isFinite(n)) {
              const clamped =
                props.min !== undefined || props.max !== undefined
                  ? Math.max(
                      props.min ?? -Infinity,
                      Math.min(props.max ?? Infinity, n)
                    )
                  : n;
              props.setValue(clamped);
            }
          }
        }}
        disabled={props.disabled}
        aria-describedby={describedBy}
        aria-invalid={props.error ? true : undefined}
        aria-required={props.required ? true : undefined}
        {...(props.min !== undefined ? { min: props.min } : {})}
        {...(props.max !== undefined ? { max: props.max } : {})}
        {...(props.step !== undefined ? { step: props.step } : {})}
      />
    </Field>
  );
}
