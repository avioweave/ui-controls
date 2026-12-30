import type { CSSProperties, PropsWithChildren } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './metrics.css';

export function SampleGrid(
  props: PropsWithChildren<{ className?: string; style?: CSSProperties }>
) {
  return (
    <div
      className={joinClassNames('kglab-sample-grid', props.className)}
      style={props.style}
    >
      {props.children}
    </div>
  );
}

export function SampleCard(props: PropsWithChildren<{ className?: string }>) {
  return (
    <article className={joinClassNames('kglab-sample-card', props.className)}>
      {props.children}
    </article>
  );
}
