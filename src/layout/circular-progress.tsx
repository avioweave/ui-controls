import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { clampFinite, clampToRange } from '../internal/gauge-math.ts';
import './circular-progress.css';
import type { ControlVariantSubset } from './control-variant.ts';

export type CircularProgressVariant = ControlVariantSubset<
  'primary' | 'success' | 'warning' | 'danger' | 'info' | 'accent'
>;

export type CircularProgressSize = 'sm' | 'md' | 'lg';

const SIZE_PX: Record<CircularProgressSize, number> = {
  sm: 40,
  md: 56,
  lg: 80,
};

const STROKE_WIDTH: Record<CircularProgressSize, number> = {
  sm: 3,
  md: 4,
  lg: 5,
};

export function CircularProgress(props: {
  value: number;
  max?: number;
  size?: CircularProgressSize;
  variant?: CircularProgressVariant;
  label?: string;
  center?: ReactNode;
  className?: string;
}) {
  const max = Math.max(0, clampFinite(props.max ?? 100, 100));
  const clamped = clampToRange(props.value, 0, max);
  const fraction = max > 0 ? clamped / max : 0;
  const size = props.size ?? 'md';
  const variant = props.variant ?? 'primary';
  const px = SIZE_PX[size];
  const stroke = STROKE_WIDTH[size];
  const radius = (px - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - fraction);

  return (
    <div
      className={joinClassNames('kglab-circular-progress', props.className)}
      role="meter"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={props.label}
      style={{ width: px, height: px }}
    >
      <svg
        viewBox={`0 0 ${px} ${px}`}
        className="kglab-circular-progress-svg"
        aria-hidden="true"
      >
        <circle
          className="kglab-circular-progress-track"
          cx={px / 2}
          cy={px / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
        />
        <circle
          className={`kglab-circular-progress-fill kglab-circular-progress--${variant}`}
          cx={px / 2}
          cy={px / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${px / 2} ${px / 2})`}
        />
      </svg>
      {props.center != null ? (
        <div className="kglab-circular-progress-center">{props.center}</div>
      ) : null}
    </div>
  );
}
