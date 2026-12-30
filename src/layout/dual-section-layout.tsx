import type { CSSProperties, ReactNode } from 'react';
import { Section } from './panel.tsx';
import { TwoColumnLayout } from './two-column-layout.tsx';
import './layout.css';

export function DualSectionLayout(props: {
  leftTitle: ReactNode;
  left: ReactNode;
  rightTitle: ReactNode;
  right: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <TwoColumnLayout
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      <Section title={props.leftTitle}>{props.left}</Section>
      <Section title={props.rightTitle}>{props.right}</Section>
    </TwoColumnLayout>
  );
}
