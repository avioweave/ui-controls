import type { CSSProperties, ReactNode } from 'react';
import type { MetricSurfaceItem } from './metric-surface-item.tsx';
import { MetricSurfaceList } from './metric-surface-list.tsx';
import { SetupOutputsFieldGridLayout } from './setup-outputs-field-grid-layout.tsx';
import './layout.css';

export function SetupOutputsMetricSurfaceLayout(props: {
  fields: ReactNode;
  outputItems: readonly MetricSurfaceItem[];
  beforeInputs?: ReactNode;
  afterInputs?: ReactNode;
  beforeOutputs?: ReactNode;
  afterOutputs?: ReactNode;
  outputsClassName?: string;
  outputsStyle?: CSSProperties;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <SetupOutputsFieldGridLayout
      fields={props.fields}
      outputs={
        <MetricSurfaceList
          items={props.outputItems}
          {...(props.outputsClassName
            ? { className: props.outputsClassName }
            : {})}
          {...(props.outputsStyle ? { style: props.outputsStyle } : {})}
        />
      }
      {...(props.beforeInputs ? { beforeInputs: props.beforeInputs } : {})}
      {...(props.afterInputs ? { afterInputs: props.afterInputs } : {})}
      {...(props.beforeOutputs ? { beforeOutputs: props.beforeOutputs } : {})}
      {...(props.afterOutputs ? { afterOutputs: props.afterOutputs } : {})}
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    />
  );
}
