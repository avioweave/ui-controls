import type { CSSProperties, ReactNode } from 'react';
import type { FactItem } from './fact-item.tsx';
import { FactList } from './fact-list.tsx';
import { MetricList } from './metric-list.tsx';
import { SetupOutputsFieldGridLayout } from './setup-outputs-field-grid-layout.tsx';
import './layout.css';

export function SetupOutputsMetricsFactsLayout(props: {
  fields: ReactNode;
  metrics: readonly { label: ReactNode; value: ReactNode }[];
  facts: readonly FactItem[];
  beforeInputs?: ReactNode;
  afterInputs?: ReactNode;
  beforeOutputs?: ReactNode;
  afterOutputs?: ReactNode;
  metricsClassName?: string;
  factsClassName?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <SetupOutputsFieldGridLayout
      fields={props.fields}
      outputs={
        <>
          <MetricList
            items={props.metrics}
            {...(props.metricsClassName
              ? { className: props.metricsClassName }
              : {})}
          />
          <FactList
            items={props.facts}
            {...(props.factsClassName
              ? { className: props.factsClassName }
              : {})}
          />
        </>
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
