import { ActionButtonGroup } from '../actions/action-button-group.tsx';
import type { ActionButtonGroupItem } from '../actions/action-button-group.tsx';
import type { CSSProperties, ReactNode } from 'react';
import { MetricSection } from '../layout/metric-section.tsx';
import './analysis-surface.css';

export function MetricActionSection(props: {
  title: ReactNode;
  titleElement?: 'h3' | 'strong';
  metrics: readonly { label: ReactNode; value: ReactNode }[];
  copy?: ReactNode;
  actions: readonly ActionButtonGroupItem[];
  metricsClassName?: string;
  metricsStyle?: CSSProperties;
  beforeMetrics?: ReactNode;
  afterMetrics?: ReactNode;
  actionsInline?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <MetricSection
      title={props.title}
      {...(props.titleElement ? { titleElement: props.titleElement } : {})}
      metrics={props.metrics}
      {...(props.copy ? { copy: props.copy } : {})}
      {...(props.metricsClassName
        ? { metricsClassName: props.metricsClassName }
        : {})}
      {...(props.metricsStyle ? { metricsStyle: props.metricsStyle } : {})}
      {...(props.beforeMetrics ? { beforeMetrics: props.beforeMetrics } : {})}
      afterMetrics={
        <>
          {props.afterMetrics}
          <ActionButtonGroup
            actions={props.actions}
            {...(props.actionsInline ? { inline: true } : {})}
          />
        </>
      }
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    />
  );
}
