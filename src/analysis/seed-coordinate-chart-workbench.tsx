import { FieldSection } from '../layout/field-section.tsx';
import type { ReactNode, RefObject } from 'react';
import { SeedCoordinateFieldGroup } from '../form/field-groups.tsx';
import { ChartSection } from './chart-section.tsx';
import './analysis-surface.css';

export function SeedCoordinateChartWorkbench(props: {
  controlsTitle?: ReactNode;
  seedLabel?: string;
  seed: number;
  setSeed: (value: number) => void;
  xLabel?: string;
  x: number;
  setX: (value: number) => void;
  yLabel?: string;
  y: number;
  setY: (value: number) => void;
  extraFields?: ReactNode;
  copy?: ReactNode;
  chartTitle: string;
  chartCopy?: ReactNode;
  chartFrameRef?: RefObject<HTMLDivElement | null>;
  chart: ReactNode;
}) {
  return (
    <>
      <FieldSection
        title={props.controlsTitle ?? 'Scan Controls'}
        fields={
          <>
            <SeedCoordinateFieldGroup
              seedLabel={props.seedLabel ?? 'Base seed'}
              seedValue={props.seed}
              setSeedValue={(value) => props.setSeed(Number(value))}
              xLabel={props.xLabel ?? 'X coordinate'}
              xValue={props.x}
              setXValue={props.setX}
              yLabel={props.yLabel ?? 'Y coordinate'}
              yValue={props.y}
              setYValue={props.setY}
            />
            {props.extraFields}
          </>
        }
        {...(props.copy ? { copy: props.copy } : {})}
      />
      <ChartSection
        title={props.chartTitle}
        {...(props.chartCopy ? { copy: props.chartCopy } : {})}
        {...(props.chartFrameRef ? { frameRef: props.chartFrameRef } : {})}
      >
        {props.chart}
      </ChartSection>
    </>
  );
}
