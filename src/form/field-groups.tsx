import { CoordinateFieldPair } from './coordinate-field-pair.tsx';
import { SeedField } from './seed-field.tsx';

export function SeedCoordinateFieldGroup(props: {
  seedLabel?: string;
  seedValue: number | string;
  setSeedValue: (value: number | string) => void;
  seedHint?: string;
  seedInputType?: 'number' | 'text';
  xLabel?: string;
  xValue: number;
  setXValue: (value: number) => void;
  xHint?: string;
  yLabel?: string;
  yValue: number;
  setYValue: (value: number) => void;
  yHint?: string;
}) {
  const seedFieldProps = {
    ...(props.seedLabel ? { label: props.seedLabel } : {}),
    ...(props.seedHint ? { hint: props.seedHint } : {}),
    ...(props.seedInputType ? { inputType: props.seedInputType } : {}),
  };

  return (
    <>
      <SeedField
        value={props.seedValue}
        setValue={props.setSeedValue}
        {...seedFieldProps}
      />
      <CoordinateFieldPair
        {...(props.xLabel ? { xLabel: props.xLabel } : {})}
        xValue={props.xValue}
        setXValue={props.setXValue}
        {...(props.xHint ? { xHint: props.xHint } : {})}
        {...(props.yLabel ? { yLabel: props.yLabel } : {})}
        yValue={props.yValue}
        setYValue={props.setYValue}
        {...(props.yHint ? { yHint: props.yHint } : {})}
      />
    </>
  );
}
