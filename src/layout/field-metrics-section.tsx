import type { CSSProperties, ReactNode } from 'react';
import { FieldSection } from './field-section.tsx';
import type { LabelValueItem } from './label-value-item.tsx';
import { MetricList } from './metric-list.tsx';
import './metrics.css';

export function FieldMetricsSection(props: {
  title: ReactNode;
  titleElement?: 'h3' | 'strong';
  fields: ReactNode;
  metrics: readonly LabelValueItem[];
  metricsClassName?: string;
  metricsStyle?: CSSProperties;
  beforeFields?: ReactNode;
  afterFields?: ReactNode;
  beforeMetrics?: ReactNode;
  afterMetrics?: ReactNode;
  actions?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <FieldSection
      title={props.title}
      {...(props.titleElement ? { titleElement: props.titleElement } : {})}
      fields={props.fields}
      {...(props.beforeFields ? { beforeFields: props.beforeFields } : {})}
      {...(props.afterFields ? { afterFields: props.afterFields } : {})}
      {...(props.actions ? { actions: props.actions } : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      {props.beforeMetrics}
      <MetricList
        items={props.metrics}
        {...(props.metricsClassName
          ? { className: props.metricsClassName }
          : {})}
        {...(props.metricsStyle ? { style: props.metricsStyle } : {})}
      />
      {props.afterMetrics}
    </FieldSection>
  );
}
