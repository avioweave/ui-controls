import type { CSSProperties, PropsWithChildren } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './layout.css';

export function TwoColumnLayout(
  props: PropsWithChildren<{ className?: string; style?: CSSProperties }>
) {
  return (
    <div
      className={joinClassNames('kglab-two-column', props.className)}
      style={props.style}
    >
      {props.children}
    </div>
  );
}
