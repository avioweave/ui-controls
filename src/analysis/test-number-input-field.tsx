import { FieldGrid } from '../form/field-grid.tsx';
import { NumberField } from '../form/number-field.tsx';
import type { PropsWithChildren } from 'react';
import './analysis-surface.css';

export function TestNumberInputField(props: {
  label: string;
  value: number;
  setValue: (value: number) => void;
  hint?: string;
  min?: number;
  max?: number;
  step?: number | 'any';
}) {
  return (
    <TestInputBlock>
      <NumberField
        label={props.label}
        value={props.value}
        setValue={props.setValue}
        {...(props.hint ? { hint: props.hint } : {})}
        {...(props.min !== undefined ? { min: props.min } : {})}
        {...(props.max !== undefined ? { max: props.max } : {})}
        {...(props.step !== undefined ? { step: props.step } : {})}
      />
    </TestInputBlock>
  );
}

function TestInputBlock(props: PropsWithChildren) {
  return (
    <FieldGrid className="kglab-test-input-block">{props.children}</FieldGrid>
  );
}
