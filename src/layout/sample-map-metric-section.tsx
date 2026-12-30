import type { CSSProperties, ReactNode } from 'react';
import type { MetricSurfaceItem } from './metric-surface-item.tsx';
import { MetricSurfaceList } from './metric-surface-list.tsx';
import { Section } from './panel.tsx';
import './preview.css';

export function SampleMapMetricSection(props: {
  title: ReactNode;
  titleElement?: 'h3' | 'strong';
  beforeMap?: ReactNode;
  metrics?: readonly MetricSurfaceItem[];
  metricsClassName?: string;
  metricsStyle?: CSSProperties;
  afterMetrics?: ReactNode;
  map: ReactNode;
  className?: string;
}) {
  return (
    <Section
      title={props.title}
      {...(props.titleElement ? { titleElement: props.titleElement } : {})}
      {...(props.className ? { className: props.className } : {})}
    >
      {props.beforeMap}
      {props.metrics ? (
        <MetricSurfaceList
          items={props.metrics}
          {...(props.metricsClassName
            ? { className: props.metricsClassName }
            : {})}
          {...(props.metricsStyle ? { style: props.metricsStyle } : {})}
        />
      ) : null}
      {props.afterMetrics}
      {props.map}
    </Section>
  );
}
