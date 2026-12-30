import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './layout.css';

export function Divider(props: {
  orientation?: 'horizontal' | 'vertical';
  label?: ReactNode;
  className?: string;
}) {
  const isVertical = props.orientation === 'vertical';

  if (props.label) {
    return (
      <div
        className={joinClassNames('kglab-divider-labeled', props.className)}
        role="separator"
        aria-orientation={isVertical ? 'vertical' : 'horizontal'}
      >
        <span className="kglab-divider-line" />
        <span className="kglab-divider-label">{props.label}</span>
        <span className="kglab-divider-line" />
      </div>
    );
  }

  return (
    <hr
      className={joinClassNames(
        isVertical ? 'kglab-divider-vertical' : 'kglab-divider',
        props.className
      )}
      role="separator"
      aria-orientation={isVertical ? 'vertical' : 'horizontal'}
    />
  );
}
