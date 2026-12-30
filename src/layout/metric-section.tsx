import type { CSSProperties, ReactNode } from 'react';
import { Section } from './panel.tsx';
import type { LabelValueItem } from './label-value-item.tsx';
import { MetricList } from './metric-list.tsx';
import { PanelCopy } from './panel-copy.tsx';
import './metrics.css';

export function MetricSection(props: {
  title: ReactNode;
  titleElement?: 'h3' | 'strong';
  metrics: readonly LabelValueItem[];
  copy?: ReactNode;
  metricsClassName?: string;
  metricsStyle?: CSSProperties;
  beforeMetrics?: ReactNode;
  afterMetrics?: ReactNode;
  actions?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Section
      title={props.title}
      {...(props.titleElement ? { titleElement: props.titleElement } : {})}
      {...(props.actions ? { actions: props.actions } : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      {props.copy ? <PanelCopy>{props.copy}</PanelCopy> : null}
      {props.beforeMetrics}
      <MetricList
        items={props.metrics}
        {...(props.metricsClassName
          ? { className: props.metricsClassName }
          : {})}
        {...(props.metricsStyle ? { style: props.metricsStyle } : {})}
      />
      {props.afterMetrics}
    </Section>
  );
}
