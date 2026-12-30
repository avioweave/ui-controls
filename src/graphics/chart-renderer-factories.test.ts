import { beforeEach, describe, expect, it, vi } from 'vitest';

const { drawBarChart, drawScatterPlot } = vi.hoisted(() => ({
  drawBarChart: vi.fn(),
  drawScatterPlot: vi.fn(),
}));

vi.mock('./draw-bar-chart.ts', () => ({ drawBarChart }));
vi.mock('./draw-scatter-plot.ts', () => ({ drawScatterPlot }));

import {
  createBarChartRenderer,
  createChartRendererMap,
  createScatterPlotRenderer,
} from './chart-renderer-factories.ts';
import {
  createBarChartSpec,
  createScatterPlotSpec,
} from './chart-spec-factories.ts';

describe('chart renderer factories', () => {
  beforeEach(() => {
    drawBarChart.mockReset();
    drawScatterPlot.mockReset();
  });

  it('builds renderer closures and maps from shared chart specs', () => {
    const canvas = {} as HTMLCanvasElement;
    const barInput = {
      width: 200,
      height: 120,
      bars: [4, 5, 6],
    };
    const scatterInput = {
      width: 200,
      height: 120,
      points: [{ x: 0.1, y: 0.9 }],
    };

    createBarChartRenderer(barInput)(canvas);
    createScatterPlotRenderer(scatterInput)(canvas);

    const renderers = createChartRendererMap({
      histogram: createBarChartSpec(barInput),
      serial: createScatterPlotSpec(scatterInput),
    });

    renderers.histogram(canvas);
    renderers.serial(canvas);

    expect(drawBarChart).toHaveBeenCalledWith(canvas, barInput);
    expect(drawScatterPlot).toHaveBeenCalledWith(canvas, scatterInput);
  });
});
