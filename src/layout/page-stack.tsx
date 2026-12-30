import type { CSSProperties, PropsWithChildren } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './layout.css';

export function PageStack(
  props: PropsWithChildren<{ className?: string; style?: CSSProperties }>
) {
  return (
    <div
      className={joinClassNames('kglab-page-stack', props.className)}
      style={props.style}
    >
      {props.children}
    </div>
  );
}
