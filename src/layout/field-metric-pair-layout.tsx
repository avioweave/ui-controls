import type { CSSProperties, ReactNode } from 'react';
import { FieldSection } from './field-section.tsx';
import { MetricSection } from './metric-section.tsx';
import { TwoColumnLayout } from './two-column-layout.tsx';
import './layout.css';

export function FieldMetricPairLayout(props: {
  fieldTitle: ReactNode;
  fields: ReactNode;
  metricsTitle: ReactNode;
  metrics: readonly { label: ReactNode; value: ReactNode }[];
  fieldTitleElement?: 'h3' | 'strong';
  metricTitleElement?: 'h3' | 'strong';
  beforeFields?: ReactNode;
  afterFields?: ReactNode;
  beforeMetrics?: ReactNode;
  afterMetrics?: ReactNode;
  fieldActions?: ReactNode;
  metricActions?: ReactNode;
  fieldClassName?: string;
  metricClassName?: string;
  metricsClassName?: string;
  metricsStyle?: CSSProperties;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <TwoColumnLayout
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      <FieldSection
        title={props.fieldTitle}
        {...(props.fieldTitleElement
          ? { titleElement: props.fieldTitleElement }
          : {})}
        fields={props.fields}
        {...(props.beforeFields ? { beforeFields: props.beforeFields } : {})}
        {...(props.afterFields ? { afterFields: props.afterFields } : {})}
        {...(props.fieldActions ? { actions: props.fieldActions } : {})}
        {...(props.fieldClassName ? { className: props.fieldClassName } : {})}
      />
      <MetricSection
        title={props.metricsTitle}
        {...(props.metricTitleElement
          ? { titleElement: props.metricTitleElement }
          : {})}
        metrics={props.metrics}
        {...(props.beforeMetrics ? { beforeMetrics: props.beforeMetrics } : {})}
        {...(props.afterMetrics ? { afterMetrics: props.afterMetrics } : {})}
        {...(props.metricActions ? { actions: props.metricActions } : {})}
        {...(props.metricClassName ? { className: props.metricClassName } : {})}
        {...(props.metricsClassName
          ? { metricsClassName: props.metricsClassName }
          : {})}
        {...(props.metricsStyle ? { metricsStyle: props.metricsStyle } : {})}
      />
    </TwoColumnLayout>
  );
}
