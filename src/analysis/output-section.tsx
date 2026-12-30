import type { CSSProperties, ReactNode } from 'react';
import { MetricList } from '../layout/metric-list.tsx';
import { Section } from '../layout/panel.tsx';
import { SampleCodeBlock } from './sample-code-block.tsx';
import './analysis-surface.css';

export function OutputSection(props: {
  title: string;
  metrics?: ReactNode;
  metricItems?: readonly { label: ReactNode; value: ReactNode }[];
  metricsClassName?: string;
  metricsStyle?: CSSProperties;
  sampleValues?: readonly number[];
  sampleFractionDigits?: number;
  sampleEmptyMessage?: string;
  footer?: ReactNode;
}) {
  const shouldRenderSamples =
    props.sampleValues !== undefined &&
    props.sampleFractionDigits !== undefined &&
    props.sampleEmptyMessage !== undefined;

  return (
    <Section title={props.title}>
      {props.metrics ??
        (props.metricItems ? (
          <MetricList
            items={props.metricItems}
            {...(props.metricsClassName
              ? { className: props.metricsClassName }
              : {})}
            {...(props.metricsStyle ? { style: props.metricsStyle } : {})}
          />
        ) : null)}
      {shouldRenderSamples ? (
        <SampleCodeBlock
          values={props.sampleValues!}
          fractionDigits={props.sampleFractionDigits!}
          emptyMessage={props.sampleEmptyMessage!}
        />
      ) : null}
      {props.footer}
    </Section>
  );
}
