import type { CSSProperties, ReactNode } from 'react';
import { MetricList } from './metric-list.tsx';
import { SampleCard, SampleGrid } from './sample-card.tsx';
import { DualSectionLayout } from './dual-section-layout.tsx';
import './layout.css';

export function MetricSampleCardGridLayout<T>(props: {
  metricsTitle?: string;
  metrics: readonly { label: ReactNode; value: ReactNode }[];
  samplesTitle?: string;
  samples: readonly T[];
  getSampleKey: (sample: T) => string;
  renderSample: (sample: T) => ReactNode;
  className?: string;
  style?: CSSProperties;
  sampleGridClassName?: string;
}) {
  return (
    <DualSectionLayout
      leftTitle={props.metricsTitle ?? 'Current Result'}
      left={<MetricList items={props.metrics} />}
      rightTitle={props.samplesTitle ?? 'Samples'}
      right={
        <SampleGrid
          {...(props.sampleGridClassName
            ? { className: props.sampleGridClassName }
            : {})}
        >
          {props.samples.map((sample) => (
            <SampleCard key={props.getSampleKey(sample)}>
              {props.renderSample(sample)}
            </SampleCard>
          ))}
        </SampleGrid>
      }
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    />
  );
}
