import type {
  BarChartRendererInput,
  ScatterPlotRendererInput,
} from './chart-renderer-types.ts';
import {
  getScatterPointBudget,
  sampleScatterPoints,
} from './sample-scatter-points.ts';
import { compressBarSeries } from './compress-bar-series.ts';

export function normalizeBarChartRendererInput(
  input: BarChartRendererInput
): BarChartRendererInput {
  const maxBarCount = Math.max(1, Math.floor(input.width));
  if (input.bars.length <= maxBarCount) {
    return input;
  }

  return {
    ...input,
    bars: compressBarSeries(input.bars, maxBarCount),
  };
}

export function normalizeScatterPlotRendererInput(
  input: ScatterPlotRendererInput
): ScatterPlotRendererInput {
  const maxPointCount = Math.max(
    1,
    getScatterPointBudget(input.width, input.height)
  );

  if (input.points.length <= maxPointCount) {
    return input;
  }

  return {
    ...input,
    points: sampleScatterPoints(input.points, maxPointCount),
  };
}
