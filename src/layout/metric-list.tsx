import type { CSSProperties } from 'react';
import type { LabelValueItem } from './label-value-item.tsx';
import { Metric } from './metric.tsx';
import { MetricGrid } from './metric-grid.tsx';
import './metrics.css';

export function MetricList(props: {
  items: readonly LabelValueItem[];
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <MetricGrid
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    >
      {props.items.map((item, index) => (
        <Metric
          key={
            typeof item.label === 'string' || typeof item.label === 'number'
              ? item.label
              : index
          }
          label={item.label}
          value={item.value}
        />
      ))}
    </MetricGrid>
  );
}
