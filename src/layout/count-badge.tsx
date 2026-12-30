import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { formatCount } from '../utils/format-number.ts';
import './count-badge.css';
import type { ControlVariantSubset } from './control-variant.ts';

export type CountBadgeVariant = ControlVariantSubset<
  'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
>;

export function CountBadge(props: {
  count: number;
  max?: number;
  variant?: CountBadgeVariant;
  ariaLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  const variant = props.variant ?? 'danger';
  const max = props.max ?? 99;
  const display =
    props.count > max ? `${formatCount(max)}+` : formatCount(props.count);
  const hidden = props.count <= 0;

  return (
    <span
      className={joinClassNames('kglab-count-badge-anchor', props.className)}
    >
      {props.children}
      {hidden ? null : (
        <span
          key={props.count}
          className={joinClassNames(
            'kglab-count-badge',
            `kglab-count-badge-${variant}`
          )}
          aria-label={props.ariaLabel ?? `${props.count}`}
        >
          {display}
        </span>
      )}
    </span>
  );
}
