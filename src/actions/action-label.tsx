import type { LabelHTMLAttributes, ReactNode } from 'react';
import type { ActionButtonVariant } from './action-button.tsx';
import { joinClassNames } from '../internal/join-class-names.ts';
import './actions.css';

export function ActionLabel(
  props: LabelHTMLAttributes<HTMLLabelElement> & {
    children: ReactNode;
    variant?: ActionButtonVariant;
  }
) {
  const { className, children, variant, ...labelProps } = props;

  return (
    <label
      {...labelProps}
      className={joinClassNames(
        'kglab-action-button',
        variant && `kglab-action-button--${variant}`,
        className
      )}
    >
      {children}
    </label>
  );
}
