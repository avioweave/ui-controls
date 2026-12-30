import type { CSSProperties, PropsWithChildren } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './metrics.css';

export function MetricGrid(
  props: PropsWithChildren<{ className?: string; style?: CSSProperties }>
) {
  return (
    <div
      className={joinClassNames('kglab-metric-grid', props.className)}
      style={props.style}
    >
      {props.children}
    </div>
  );
}
