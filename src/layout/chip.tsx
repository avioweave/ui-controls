import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './chip.css';
import type { ControlVariantSubset } from './control-variant.ts';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';

export type ChipVariant = ControlVariantSubset<
  'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
>;

export function Chip(props: {
  children: ReactNode;
  variant?: ChipVariant;
  icon?: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}) {
  const variant = props.variant ?? 'neutral';
  const clickable = props.onClick != null;
  const hasDismiss = props.onDismiss != null;
  const useSpan = hasDismiss || !clickable;

  const handleKeyDown = (event: ReactKeyboardEvent) => {
    if (!clickable) return;
    if (hasCommandModifier(event)) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      props.onClick!();
    }
  };

  const Tag = useSpan ? 'span' : 'button';

  return (
    <Tag
      type={!useSpan ? 'button' : undefined}
      role={useSpan && clickable ? 'button' : undefined}
      tabIndex={useSpan && clickable ? 0 : undefined}
      onClick={props.onClick}
      onKeyDown={useSpan && clickable ? handleKeyDown : undefined}
      className={joinClassNames(
        'kglab-chip',
        variant !== 'neutral' ? `kglab-chip-${variant}` : undefined,
        clickable ? 'kglab-chip-clickable' : undefined,
        props.selected ? 'kglab-chip-selected' : undefined,
        props.className
      )}
      aria-pressed={
        clickable && props.selected != null ? props.selected : undefined
      }
    >
      {props.icon != null ? (
        <span className="kglab-chip-icon" aria-hidden="true">
          {props.icon}
        </span>
      ) : null}
      {props.children}
      {hasDismiss ? (
        <button
          type="button"
          className="kglab-chip-dismiss"
          onClick={(e) => {
            e.stopPropagation();
            props.onDismiss!();
          }}
          aria-label={props.dismissLabel ?? 'Remove'}
        >
          ×
        </button>
      ) : null}
    </Tag>
  );
}
