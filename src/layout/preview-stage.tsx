import type { CSSProperties, RefObject } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './preview.css';

export function PreviewStage(props: {
  stageRef?: RefObject<HTMLDivElement | null>;
  minHeight: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      ref={props.stageRef}
      className={joinClassNames('kglab-terrain-stage', props.className)}
      style={{ minHeight: `${props.minHeight}px`, ...props.style }}
    />
  );
}
