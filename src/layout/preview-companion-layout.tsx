import type { CSSProperties, ReactNode } from 'react';
import { TwoColumnLayout } from './two-column-layout.tsx';
import './layout.css';

export function PreviewCompanionLayout(props: {
  preview: ReactNode;
  companion: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <TwoColumnLayout
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      {props.preview}
      {props.companion}
    </TwoColumnLayout>
  );
}
