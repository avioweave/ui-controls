import { memo, type ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { formatCount } from '../utils/format-number.ts';
import './status-effect.css';

export type StatusEffectKind = 'buff' | 'debuff' | 'neutral';

/**
 * `variant` on `StatusEffect` never carried colour — it names a game effect.
 * @deprecated Use {@link StatusEffectKind} with the `effect` prop.
 */
export type StatusEffectVariant = StatusEffectKind;

export const StatusEffect = memo(function StatusEffect(props: {
  icon: ReactNode;
  label: string;
  effect?: StatusEffectKind;
  /** @deprecated Use `effect`. Ignored when `effect` is set. */
  variant?: StatusEffectVariant;
  duration?: string;
  stacks?: number;
  className?: string;
}) {
  const variant = props.effect ?? props.variant ?? 'neutral';

  return (
    <div
      className={joinClassNames(
        'kglab-status-effect',
        `kglab-status-effect-${variant}`,
        props.className
      )}
      role="status"
      aria-label={props.label}
    >
      <span className="kglab-status-effect-icon" aria-hidden="true">
        {props.icon}
      </span>
      {props.stacks !== undefined && props.stacks > 1 ? (
        <span className="kglab-status-effect-stacks">
          {formatCount(props.stacks)}
        </span>
      ) : null}
      {props.duration ? (
        <span className="kglab-status-effect-duration">{props.duration}</span>
      ) : null}
    </div>
  );
});

export function StatusEffectBar(props: {
  effects: readonly {
    id: string;
    icon: ReactNode;
    label: string;
    effect?: StatusEffectKind;
    /** @deprecated Use `effect`. */
    variant?: StatusEffectVariant;
    duration?: string;
    stacks?: number;
  }[];
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={joinClassNames('kglab-status-effect-bar', props.className)}
      role="list"
      aria-label={props.ariaLabel ?? 'Active effects'}
    >
      {props.effects.map(({ id, ...rest }) => (
        <div key={id} role="listitem">
          <StatusEffect {...rest} />
        </div>
      ))}
    </div>
  );
}
