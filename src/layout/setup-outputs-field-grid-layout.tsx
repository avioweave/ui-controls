import type { CSSProperties, ReactNode } from 'react';
import { FieldGrid } from '../form/field-grid.tsx';
import { DualSectionLayout } from './dual-section-layout.tsx';
import './layout.css';

export function SetupOutputsFieldGridLayout(props: {
  fields: ReactNode;
  beforeInputs?: ReactNode;
  afterInputs?: ReactNode;
  beforeOutputs?: ReactNode;
  outputs: ReactNode;
  afterOutputs?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <DualSectionLayout
      leftTitle="Inputs"
      left={
        <>
          {props.beforeInputs}
          <FieldGrid>{props.fields}</FieldGrid>
          {props.afterInputs}
        </>
      }
      rightTitle="Outputs"
      right={
        <>
          {props.beforeOutputs}
          {props.outputs}
          {props.afterOutputs}
        </>
      }
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    />
  );
}
