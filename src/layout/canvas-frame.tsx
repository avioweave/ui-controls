import { ActionToolbar } from './action-toolbar.tsx';
import type { ActionToolbarItem } from './action-toolbar-item.tsx';
import type { ReactNode, RefObject } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './preview.css';

export function CanvasFrame(props: {
  title: ReactNode;
  titleElement?: 'h3' | 'strong';
  actions?: ReactNode;
  actionItems?: readonly ActionToolbarItem[];
  className?: string;
  canvasRef?: RefObject<HTMLCanvasElement | null>;
  canvasLabel?: string;
  caption?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className={joinClassNames('kglab-canvas-frame', props.className)}>
      <FrameHeader
        title={props.title}
        {...(props.titleElement ? { titleElement: props.titleElement } : {})}
        {...(props.actions ? { actions: props.actions } : {})}
        {...(props.actionItems ? { actionItems: props.actionItems } : {})}
      />
      {props.children ??
        (props.canvasRef ? (
          <canvas
            ref={props.canvasRef}
            role="img"
            aria-label={props.canvasLabel ?? 'Chart'}
          />
        ) : null)}
      {props.footer ?? (props.caption ? <p>{props.caption}</p> : null)}
    </section>
  );
}

function FrameHeader(props: {
  title: ReactNode;
  titleElement?: 'h3' | 'strong';
  actions?: ReactNode;
  actionItems?: readonly ActionToolbarItem[];
}) {
  const TitleTag = props.titleElement ?? 'strong';

  return (
    <div className="kglab-canvas-head kglab-canvas-head-row">
      <TitleTag>{props.title}</TitleTag>
      {props.actions || props.actionItems ? (
        <div className="kglab-canvas-head-actions">
          {props.actions ??
            (props.actionItems ? (
              <ActionToolbar items={props.actionItems} />
            ) : null)}
        </div>
      ) : null}
    </div>
  );
}
