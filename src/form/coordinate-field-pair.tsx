import type { ReactNode } from 'react';
import { NumberField } from './number-field.tsx';
import './form.css';

export function CoordinateFieldPair(props: {
  xLabel?: ReactNode;
  xValue: number;
  setXValue: (value: number) => void;
  xHint?: ReactNode;
  yLabel?: ReactNode;
  yValue: number;
  setYValue: (value: number) => void;
  yHint?: ReactNode;
}) {
  const xFieldProps = props.xHint ? { hint: props.xHint } : {};
  const yFieldProps = props.yHint ? { hint: props.yHint } : {};

  return (
    <>
      <NumberField
        label={props.xLabel ?? 'X'}
        value={props.xValue}
        setValue={props.setXValue}
        {...xFieldProps}
      />
      <NumberField
        label={props.yLabel ?? 'Y'}
        value={props.yValue}
        setValue={props.setYValue}
        {...yFieldProps}
      />
    </>
  );
}
