import { PanelCopy } from '../layout/panel-copy.tsx';
import type { PropsWithChildren, ReactNode, RefObject } from 'react';
import { Section } from '../layout/panel.tsx';
import { ChartFrame } from './chart-frame.tsx';
import './analysis-surface.css';

export function ChartSection(
  props: PropsWithChildren<{
    title: string;
    titleElement?: 'h3' | 'strong';
    copy?: ReactNode;
    beforeChart?: ReactNode;
    afterChart?: ReactNode;
    frameRef?: RefObject<HTMLDivElement | null>;
    frameClassName?: string;
    className?: string;
  }>
) {
  return (
    <Section
      title={props.title}
      {...(props.titleElement ? { titleElement: props.titleElement } : {})}
      {...(props.className ? { className: props.className } : {})}
    >
      {props.copy ? <PanelCopy>{props.copy}</PanelCopy> : null}
      {props.beforeChart}
      <ChartFrame
        {...(props.frameRef ? { frameRef: props.frameRef } : {})}
        {...(props.frameClassName ? { className: props.frameClassName } : {})}
      >
        {props.children}
      </ChartFrame>
      {props.afterChart}
    </Section>
  );
}
