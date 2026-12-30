import type { CSSProperties, PropsWithChildren, ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './panel.css';

export function Section(
  props: PropsWithChildren<{
    title: ReactNode;
    titleElement?: 'h3' | 'strong';
    actions?: ReactNode;
    className?: string;
    style?: CSSProperties;
  }>
) {
  const TitleTag = props.titleElement ?? 'h3';

  return (
    <section
      className={joinClassNames('kglab-panel', props.className)}
      style={props.style}
    >
      {props.actions ? (
        <div className="kglab-canvas-head kglab-canvas-head-row">
          <TitleTag>{props.title}</TitleTag>
          <div className="kglab-canvas-head-actions">{props.actions}</div>
        </div>
      ) : (
        <TitleTag>{props.title}</TitleTag>
      )}
      {props.children}
    </section>
  );
}
