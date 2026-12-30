import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { clampFinite, clampToRange } from '../internal/gauge-math.ts';
import './progress-bar.css';
import type { ControlVariantSubset } from './control-variant.ts';

export type ProgressBarVariant = ControlVariantSubset<
  | 'accent'
  | 'primary'
  | 'secondary'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
>;
export type ProgressBarSize = 'sm' | 'md' | 'lg';

export function ProgressBar(props: {
  value: number;
  max?: number;
  variant?: ProgressBarVariant;
  size?: ProgressBarSize;
  label?: ReactNode;
  ariaLabel?: string;
  animated?: boolean;
  indeterminate?: boolean;
  className?: string;
}) {
  const max = Math.max(0, clampFinite(props.max ?? 100, 100));
  const value = clampToRange(props.value, 0, max);
  const percent = max > 0 ? (value / max) * 100 : 0;
  const variant = props.variant ?? 'accent';
  const size = props.size ?? 'md';
  const indeterminate = props.indeterminate ?? false;

  return (
    <div
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : value}
      aria-valuemin={0}
      aria-valuemax={indeterminate ? undefined : max}
      aria-label={props.ariaLabel ?? 'Progress'}
      className={joinClassNames(
        'kglab-progress-bar',
        `kglab-progress-bar-${variant}`,
        size !== 'md' ? `kglab-progress-bar-${size}` : undefined,
        indeterminate ? 'kglab-progress-bar-indeterminate' : undefined,
        props.animated ? 'kglab-progress-bar-animated' : undefined,
        props.className
      )}
    >
      <div
        className="kglab-progress-bar-fill"
        style={indeterminate ? undefined : { width: `${percent}%` }}
      />
      {props.label != null ? (
        <span className="kglab-progress-bar-label">{props.label}</span>
      ) : null}
    </div>
  );
}
