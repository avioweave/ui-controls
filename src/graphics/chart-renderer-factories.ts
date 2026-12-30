import type {
  BarChartRendererInput,
  ChartRendererSpec,
  ScatterPlotRendererInput,
} from './chart-renderer-types.ts';
import {
  createBarChartSpec,
  createScatterPlotSpec,
  renderChartSpec,
} from './chart-spec-factories.ts';

export function createBarChartRenderer(input: BarChartRendererInput) {
  return (canvas: HTMLCanvasElement) => {
    renderChartSpec(canvas, createBarChartSpec(input));
  };
}

export function createScatterPlotRenderer(input: ScatterPlotRendererInput) {
  return (canvas: HTMLCanvasElement) => {
    renderChartSpec(canvas, createScatterPlotSpec(input));
  };
}

export function createChartRendererMap<TId extends string>(
  specs: Readonly<Record<TId, ChartRendererSpec>>
): Record<TId, (canvas: HTMLCanvasElement) => void> {
  const renderers = {} as Record<TId, (canvas: HTMLCanvasElement) => void>;

  for (const id in specs) {
    const spec = specs[id];
    renderers[id] =
      spec.kind === 'bar'
        ? createBarChartRenderer(spec.input)
        : createScatterPlotRenderer(spec.input);
  }

  return renderers;
}
