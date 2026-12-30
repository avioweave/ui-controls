// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { drawBarChart, drawScatterPlot } = vi.hoisted(() => ({
  drawBarChart: vi.fn(),
  drawScatterPlot: vi.fn(),
}));

vi.mock('./draw-bar-chart.ts', () => ({ drawBarChart }));
vi.mock('./draw-scatter-plot.ts', () => ({ drawScatterPlot }));

import { normalizeScatterPlotRendererInput } from './normalize-chart-input.ts';
import { sampleScatterPoints } from './sample-scatter-points.ts';

describe('sampleScatterPoints', () => {
  beforeEach(() => {
    drawBarChart.mockReset();
    drawScatterPlot.mockReset();
  });

  it('samples oversized scatter plots down to a bounded point count', () => {
    const points = Array.from({ length: 10 }, (_, index) => ({
      x: index / 10,
      y: 1 - index / 10,
    }));

    expect(sampleScatterPoints(points, 4)).toEqual([
      points[0],
      points[2],
      points[5],
      points[7],
    ]);
    expect(
      normalizeScatterPlotRendererInput({
        width: 10,
        height: 10,
        points,
      }).points
    ).toHaveLength(8);
  });
});

describe('sampleScatterPoints passthrough', () => {
  it('returns a copy when the series already fits the target', () => {
    const points = [{ x: 0, y: 0 }];
    const sampled = sampleScatterPoints(points, 4);

    expect(sampled).toEqual(points);
    expect(sampled).not.toBe(points);
  });
});
