import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './preview.css';
import type { PreviewFrameFooterFact } from './preview-frame-footer-fact.tsx';

export function PreviewFrameFooter(props: {
  status?: ReactNode;
  facts?: readonly PreviewFrameFooterFact[];
  note?: ReactNode;
  className?: string;
}) {
  const hasFacts = (props.facts?.length ?? 0) > 0;

  if (!props.status && !hasFacts && !props.note) {
    return null;
  }

  return (
    <div
      className={joinClassNames('kglab-preview-frame-footer', props.className)}
    >
      {props.status ? (
        <p className="kglab-canvas-status">{props.status}</p>
      ) : null}
      {hasFacts ? (
        <div className="kglab-preview-frame-facts">
          {props.facts?.map((fact, index) => (
            <span key={index}>
              <strong>{fact.label}:</strong> {fact.value}
            </span>
          ))}
        </div>
      ) : null}
      {props.note ? (
        <p className="kglab-preview-frame-note">{props.note}</p>
      ) : null}
    </div>
  );
}
