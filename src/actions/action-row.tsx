import type { PropsWithChildren } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './actions.css';

export function ActionRow(props: PropsWithChildren<{ inline?: boolean }>) {
  return (
    <div
      className={joinClassNames(
        'kglab-action-row',
        props.inline && 'kglab-action-row-inline'
      )}
    >
      {props.children}
    </div>
  );
}
