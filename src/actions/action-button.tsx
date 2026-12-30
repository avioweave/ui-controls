import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_PRESS } from '../audio/audio-cue-names.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './actions.css';
import type { ControlVariantSubset } from '../layout/control-variant.ts';

export type ActionButtonVariant = ControlVariantSubset<
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
>;

export function ActionButton(
  props: ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode;
    variant?: ActionButtonVariant;
  }
) {
  const {
    className,
    type = 'button',
    children,
    variant,
    onClick,
    ...buttonProps
  } = props;

  const publish = useAudioCue();

  return (
    <button
      {...buttonProps}
      type={type}
      className={joinClassNames(
        'kglab-action-button',
        variant && `kglab-action-button--${variant}`,
        className
      )}
      onClick={(event) => {
        publish({ name: CUE_PRESS });
        onClick?.(event);
      }}
    >
      {children}
    </button>
  );
}
