import type { ReactNode } from 'react';
import { useId } from 'react';
import { Field } from './field.tsx';
import './form.css';

export function TextareaField(props: {
  label: ReactNode;
  value: string;
  setValue: (value: string) => void;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  rows?: number;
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
      <textarea
        className="kglab-field-textarea"
        rows={props.rows ?? 8}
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
