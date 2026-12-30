import type { PropsWithChildren, RefObject } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './analysis-surface.css';

export function ChartFrame(
  props: PropsWithChildren<{
    frameRef?: RefObject<HTMLDivElement | null>;
    className?: string;
  }>
) {
  return (
    <div
      ref={props.frameRef}
      className={joinClassNames('kglab-chart-frame', props.className)}
    >
      {props.children}
    </div>
  );
}
