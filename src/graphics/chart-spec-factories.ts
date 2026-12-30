import { drawBarChart } from './draw-bar-chart.ts';
import { drawScatterPlot } from './draw-scatter-plot.ts';
import type {
  BarChartRendererInput,
  ChartRendererSpec,
  ScatterPlotRendererInput,
} from './chart-renderer-types.ts';
import {
  normalizeBarChartRendererInput,
  normalizeScatterPlotRendererInput,
} from './normalize-chart-input.ts';

export function createBarChartSpec(
  input: BarChartRendererInput
): ChartRendererSpec {
  return { kind: 'bar', input };
}

export function createScatterPlotSpec(
  input: ScatterPlotRendererInput
): ChartRendererSpec {
  return { kind: 'scatter', input };
}

export function renderChartSpec(
  canvas: HTMLCanvasElement,
  spec: ChartRendererSpec
) {
  if (spec.kind === 'bar') {
    drawBarChart(canvas, normalizeBarChartRendererInput(spec.input));
    return;
  }

  drawScatterPlot(canvas, normalizeScatterPlotRendererInput(spec.input));
}
