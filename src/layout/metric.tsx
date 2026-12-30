import type { ReactNode } from 'react';
import './metrics.css';

export function Metric(props: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="kglab-metric">
      <span>{props.label}</span>
      <strong>{props.value}</strong>
    </div>
  );
}
