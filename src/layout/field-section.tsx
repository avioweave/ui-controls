import type { CSSProperties, PropsWithChildren, ReactNode } from 'react';
import { FieldGrid } from '../form/field-grid.tsx';
import { Section } from './panel.tsx';
import { PanelCopy } from './panel-copy.tsx';
import './metrics.css';

export function FieldSection(
  props: PropsWithChildren<{
    title: ReactNode;
    titleElement?: 'h3' | 'strong';
    fields: ReactNode;
    copy?: ReactNode;
    beforeFields?: ReactNode;
    afterFields?: ReactNode;
    actions?: ReactNode;
    className?: string;
    style?: CSSProperties;
  }>
) {
  return (
    <Section
      title={props.title}
      {...(props.titleElement ? { titleElement: props.titleElement } : {})}
      {...(props.actions ? { actions: props.actions } : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      {props.beforeFields}
      <FieldGrid>{props.fields}</FieldGrid>
      {props.afterFields}
      {props.copy ? <PanelCopy>{props.copy}</PanelCopy> : null}
      {props.children}
    </Section>
  );
}
