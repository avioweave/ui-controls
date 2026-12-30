import type { PropsWithChildren, ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './metrics.css';

export function PanelCopy(props: PropsWithChildren) {
  return <p className="kglab-panel-copy">{props.children}</p>;
}

export function PanelCopyStack(props: {
  items: readonly ReactNode[];
  className?: string;
}) {
  return (
    <div className={joinClassNames('kglab-panel-copy', props.className)}>
      {props.items.map((item, index) => (
        <p key={index}>{item}</p>
      ))}
    </div>
  );
}
