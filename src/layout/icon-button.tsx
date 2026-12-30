import type { ReactNode, RefObject } from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_PRESS } from '../audio/audio-cue-names.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './toolbar.css';
import type { ControlVariantSubset } from './control-variant.ts';

export type IconButtonVariant = ControlVariantSubset<
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
>;

export function IconButton(props: {
  ariaLabel: string;
  children: ReactNode;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  className?: string;
  disabled?: boolean;
  variant?: IconButtonVariant;
  onClick: () => void;
  title?: string;
  cue?: string | null;
}) {
  const publish = useAudioCue();
  const cueName = props.cue === undefined ? CUE_PRESS : props.cue;

  return (
    <button
      ref={props.buttonRef}
      type="button"
      className={joinClassNames(
        'kglab-icon-button',
        props.variant ? `kglab-icon-button--${props.variant}` : undefined,
        props.className
      )}
      onClick={() => {
        if (cueName !== null) publish({ name: cueName });
        props.onClick();
      }}
      aria-label={props.ariaLabel}
      title={props.title ?? props.ariaLabel}
      {...(props.disabled === undefined ? {} : { disabled: props.disabled })}
    >
      {props.children}
    </button>
  );
}
