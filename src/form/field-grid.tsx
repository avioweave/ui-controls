import type { CSSProperties, PropsWithChildren } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './form.css';

export function FieldGrid(
  props: PropsWithChildren<{ className?: string; style?: CSSProperties }>
) {
  return (
    <div
      className={joinClassNames('kglab-field-grid', props.className)}
      style={props.style}
    >
      {props.children}
    </div>
  );
}
