export type BarChartRendererInput = {
  width: number;
  height: number;
  bars: readonly number[];
  maxValue?: number;
  verticalMarkerRatio?: number | null;
  horizontalMarkerValue?: number | null;
  hueStart?: number;
  hueRange?: number;
};

export type ScatterPlotRendererInput = {
  width: number;
  height: number;
  points: readonly { x: number; y: number }[];
};

export type ChartRendererSpec =
  | {
      kind: 'bar';
      input: BarChartRendererInput;
    }
  | {
      kind: 'scatter';
      input: ScatterPlotRendererInput;
    };
