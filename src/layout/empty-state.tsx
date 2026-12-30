import type { PropsWithChildren, ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './empty-state.css';

export function EmptyState(
  props: PropsWithChildren<{
    icon?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    className?: string;
  }>
) {
  return (
    <div className={joinClassNames('kglab-empty-state', props.className)}>
      {props.icon ? (
        <span className="kglab-empty-state-icon" aria-hidden="true">
          {props.icon}
        </span>
      ) : null}
      <p className="kglab-empty-state-title">{props.title}</p>
      {props.description ? (
        <p className="kglab-empty-state-description">{props.description}</p>
      ) : null}
      {props.children ? (
        <div className="kglab-empty-state-action">{props.children}</div>
      ) : null}
    </div>
  );
}
