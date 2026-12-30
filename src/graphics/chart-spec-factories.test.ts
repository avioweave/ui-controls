import { beforeEach, describe, expect, it, vi } from 'vitest';

const { drawBarChart, drawScatterPlot } = vi.hoisted(() => ({
  drawBarChart: vi.fn(),
  drawScatterPlot: vi.fn(),
}));

vi.mock('./draw-bar-chart.ts', () => ({ drawBarChart }));
vi.mock('./draw-scatter-plot.ts', () => ({ drawScatterPlot }));

import {
  createBarChartSpec,
  createScatterPlotSpec,
  renderChartSpec,
} from './chart-spec-factories.ts';
import type { ChartRendererSpec } from './chart-renderer-types.ts';

describe('chart spec factories', () => {
  beforeEach(() => {
    drawBarChart.mockReset();
    drawScatterPlot.mockReset();
  });

  it('renders bar and scatter specs through the matching canvas helper', () => {
    const canvas = {} as HTMLCanvasElement;
    const barSpec: ChartRendererSpec = createBarChartSpec({
      width: 320,
      height: 180,
      bars: [1, 2, 3],
    });
    const scatterSpec: ChartRendererSpec = createScatterPlotSpec({
      width: 320,
      height: 180,
      points: [{ x: 0.25, y: 0.75 }],
    });

    renderChartSpec(canvas, barSpec);
    renderChartSpec(canvas, scatterSpec);

    expect(drawBarChart).toHaveBeenCalledWith(canvas, barSpec.input);
    expect(drawScatterPlot).toHaveBeenCalledWith(canvas, scatterSpec.input);
  });

  it('creates declarative chart specs for page-level analysis hooks', () => {
    expect(
      createBarChartSpec({
        width: 240,
        height: 120,
        bars: [2, 4, 6],
        horizontalMarkerValue: 3,
      })
    ).toEqual({
      kind: 'bar',
      input: {
        width: 240,
        height: 120,
        bars: [2, 4, 6],
        horizontalMarkerValue: 3,
      },
    });

    expect(
      createScatterPlotSpec({
        width: 240,
        height: 120,
        points: [{ x: 0.1, y: 0.9 }],
      })
    ).toEqual({
      kind: 'scatter',
      input: {
        width: 240,
        height: 120,
        points: [{ x: 0.1, y: 0.9 }],
      },
    });
  });
});
