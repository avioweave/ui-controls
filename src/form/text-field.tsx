import type { ReactNode } from 'react';
import { useId } from 'react';
import { Field } from './field.tsx';
import './form.css';

export function TextField(props: {
  label: ReactNode;
  value: string;
  setValue: (value: string) => void;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}) {
  const descriptionId = useId();
  const describedBy = props.error || props.hint ? descriptionId : undefined;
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
        type="text"
        value={props.value}
        onChange={(event) => props.setValue(event.target.value)}
        placeholder={props.placeholder}
        disabled={props.disabled}
        aria-describedby={describedBy}
        aria-invalid={props.error ? true : undefined}
        aria-required={props.required ? true : undefined}
      />
    </Field>
  );
}
