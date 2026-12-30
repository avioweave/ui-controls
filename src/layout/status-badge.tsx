import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './status-badge.css';
import type { ControlVariantSubset } from './control-variant.ts';

export type StatusBadgeVariant = ControlVariantSubset<
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
>;

export function StatusBadge(props: {
  children: ReactNode;
  variant?: StatusBadgeVariant;
  className?: string;
}) {
  const variant = props.variant ?? 'neutral';

  return (
    <span
      role="status"
      className={joinClassNames(
        'kglab-status-badge',
        `kglab-status-badge-${variant}`,
        props.className
      )}
    >
      {props.children}
    </span>
  );
}
