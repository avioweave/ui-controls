import { beforeEach, describe, expect, it, vi } from 'vitest';

const { drawBarChart, drawScatterPlot } = vi.hoisted(() => ({
  drawBarChart: vi.fn(),
  drawScatterPlot: vi.fn(),
}));

vi.mock('./draw-bar-chart.ts', () => ({ drawBarChart }));
vi.mock('./draw-scatter-plot.ts', () => ({ drawScatterPlot }));

import { renderChartSpec } from './chart-spec-factories.ts';

describe('normalize chart input', () => {
  beforeEach(() => {
    drawBarChart.mockReset();
    drawScatterPlot.mockReset();
  });

  it('normalizes oversized chart specs before painting', () => {
    const canvas = {} as HTMLCanvasElement;

    renderChartSpec(canvas, {
      kind: 'bar',
      input: {
        width: 2,
        height: 120,
        bars: [1, 2, 3, 4],
      },
    });
    renderChartSpec(canvas, {
      kind: 'scatter',
      input: {
        width: 10,
        height: 10,
        points: Array.from({ length: 10 }, (_, index) => ({
          x: index / 10,
          y: index / 10,
        })),
      },
    });

    expect(drawBarChart).toHaveBeenCalledWith(canvas, {
      width: 2,
      height: 120,
      bars: [3, 7],
    });
    expect(drawScatterPlot).toHaveBeenCalledWith(canvas, {
      width: 10,
      height: 10,
      points: [
        { x: 0, y: 0 },
        { x: 0.1, y: 0.1 },
        { x: 0.2, y: 0.2 },
        { x: 0.3, y: 0.3 },
        { x: 0.5, y: 0.5 },
        { x: 0.6, y: 0.6 },
        { x: 0.7, y: 0.7 },
        { x: 0.8, y: 0.8 },
      ],
    });
  });
});
