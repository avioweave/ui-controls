import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './gradient-background.css';
import type { ControlVariantSubset } from './control-variant.ts';

export type GradientBackgroundVariant = ControlVariantSubset<
  | 'accent'
  | 'primary'
  | 'secondary'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
>;

export type GradientBackgroundDirection =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'center';

export function GradientBackground(props: {
  children: ReactNode;
  variant?: GradientBackgroundVariant;
  direction?: GradientBackgroundDirection;
  className?: string;
}) {
  const variant = props.variant ?? 'neutral';
  const direction = props.direction ?? 'bottom';

  return (
    <div
      className={joinClassNames(
        'kglab-gradient-bg',
        `kglab-gradient-bg-${variant}`,
        `kglab-gradient-bg-${direction}`,
        props.className
      )}
    >
      {props.children}
    </div>
  );
}
