import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './form.css';

/*
 * The hint and the error sit outside the `<label>`, not inside it.
 *
 * A wrapping label names its control from its whole text content, so a hint
 * placed beside the input becomes part of the name rather than a description
 * of it - and because the error replaces the hint, validation rewrites the
 * name of the control the user is typing in (#366). `aria-describedby` alone
 * does not undo that; the text has to leave the label as well.
 *
 * `descriptionId` is minted by the field rather than here, because the element
 * that has to point at it is the field's own control.
 */
export function Field(props: {
  label: ReactNode;
  children: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  descriptionId?: string;
}) {
  return (
    <div
      className={joinClassNames(
        'kglab-field',
        props.error ? 'kglab-field-invalid' : undefined
      )}
    >
      <label className="kglab-field-control">
        <span className="kglab-field-label">
          {props.label}
          {props.required ? (
            <span className="kglab-field-required" aria-hidden="true">
              *
            </span>
          ) : null}
        </span>
        {props.children}
      </label>
      {props.error ? (
        <small
          className="kglab-field-error"
          role="alert"
          id={props.descriptionId}
        >
          {props.error}
        </small>
      ) : props.hint ? (
        <small className="kglab-field-hint" id={props.descriptionId}>
          {props.hint}
        </small>
      ) : null}
    </div>
  );
}
