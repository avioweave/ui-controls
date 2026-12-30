import type { CSSProperties, ReactNode } from 'react';
import { FieldMetricsSection } from './field-metrics-section.tsx';
import { TwoColumnLayout } from './two-column-layout.tsx';
import './layout.css';

export function FieldMetricsPairLayout(props: {
  leftTitle: ReactNode;
  leftFields: ReactNode;
  leftMetrics: readonly { label: ReactNode; value: ReactNode }[];
  rightTitle: ReactNode;
  rightFields: ReactNode;
  rightMetrics: readonly { label: ReactNode; value: ReactNode }[];
  leftTitleElement?: 'h3' | 'strong';
  rightTitleElement?: 'h3' | 'strong';
  leftBeforeFields?: ReactNode;
  leftAfterFields?: ReactNode;
  leftBeforeMetrics?: ReactNode;
  leftAfterMetrics?: ReactNode;
  rightBeforeFields?: ReactNode;
  rightAfterFields?: ReactNode;
  rightBeforeMetrics?: ReactNode;
  rightAfterMetrics?: ReactNode;
  leftActions?: ReactNode;
  rightActions?: ReactNode;
  leftClassName?: string;
  rightClassName?: string;
  leftMetricsClassName?: string;
  leftMetricsStyle?: CSSProperties;
  rightMetricsClassName?: string;
  rightMetricsStyle?: CSSProperties;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <TwoColumnLayout
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      <FieldMetricsSection
        title={props.leftTitle}
        {...(props.leftTitleElement
          ? { titleElement: props.leftTitleElement }
          : {})}
        fields={props.leftFields}
        metrics={props.leftMetrics}
        {...(props.leftBeforeFields
          ? { beforeFields: props.leftBeforeFields }
          : {})}
        {...(props.leftAfterFields
          ? { afterFields: props.leftAfterFields }
          : {})}
        {...(props.leftBeforeMetrics
          ? { beforeMetrics: props.leftBeforeMetrics }
          : {})}
        {...(props.leftAfterMetrics
          ? { afterMetrics: props.leftAfterMetrics }
          : {})}
        {...(props.leftActions ? { actions: props.leftActions } : {})}
        {...(props.leftClassName ? { className: props.leftClassName } : {})}
        {...(props.leftMetricsClassName
          ? { metricsClassName: props.leftMetricsClassName }
          : {})}
        {...(props.leftMetricsStyle
          ? { metricsStyle: props.leftMetricsStyle }
          : {})}
      />
      <FieldMetricsSection
        title={props.rightTitle}
        {...(props.rightTitleElement
          ? { titleElement: props.rightTitleElement }
          : {})}
        fields={props.rightFields}
        metrics={props.rightMetrics}
        {...(props.rightBeforeFields
          ? { beforeFields: props.rightBeforeFields }
          : {})}
        {...(props.rightAfterFields
          ? { afterFields: props.rightAfterFields }
          : {})}
        {...(props.rightBeforeMetrics
          ? { beforeMetrics: props.rightBeforeMetrics }
          : {})}
        {...(props.rightAfterMetrics
          ? { afterMetrics: props.rightAfterMetrics }
          : {})}
        {...(props.rightActions ? { actions: props.rightActions } : {})}
        {...(props.rightClassName ? { className: props.rightClassName } : {})}
        {...(props.rightMetricsClassName
          ? { metricsClassName: props.rightMetricsClassName }
          : {})}
        {...(props.rightMetricsStyle
          ? { metricsStyle: props.rightMetricsStyle }
          : {})}
      />
    </TwoColumnLayout>
  );
}
