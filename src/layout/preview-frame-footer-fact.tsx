import type { ReactNode } from 'react';
import './preview.css';

export type PreviewFrameFooterFact = {
  label: ReactNode;
  value: ReactNode;
};

export function createPreviewFrameFooterFact(
  label: ReactNode,
  value: ReactNode
): PreviewFrameFooterFact {
  return { label, value };
}
