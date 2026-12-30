// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { drawBarChart, drawScatterPlot } = vi.hoisted(() => ({
  drawBarChart: vi.fn(),
  drawScatterPlot: vi.fn(),
}));

vi.mock('./draw-bar-chart.ts', () => ({ drawBarChart }));
vi.mock('./draw-scatter-plot.ts', () => ({ drawScatterPlot }));

import { compressBarSeries } from './compress-bar-series.ts';
import { normalizeBarChartRendererInput } from './normalize-chart-input.ts';

describe('compressBarSeries', () => {
  beforeEach(() => {
    drawBarChart.mockReset();
    drawScatterPlot.mockReset();
  });

  it('compresses oversized bar series to the available chart width', () => {
    expect(compressBarSeries([1, 2, 3, 4], 2)).toEqual([3, 7]);
    expect(
      normalizeBarChartRendererInput({
        width: 2,
        height: 120,
        bars: [1, 2, 3, 4],
      })
    ).toEqual({
      width: 2,
      height: 120,
      bars: [3, 7],
    });
  });
});

describe('compressBarSeries passthrough', () => {
  it('returns a copy when the series already fits the target', () => {
    const bars = [1, 2, 3];
    const compressed = compressBarSeries(bars, 5);

    expect(compressed).toEqual(bars);
    expect(compressed).not.toBe(bars);
  });

  it('clamps the target count to at least one bucket', () => {
    expect(compressBarSeries([1, 2, 3, 4], 0)).toEqual([10]);
  });

  it('returns empty array for empty input', () => {
    expect(compressBarSeries([], 5)).toEqual([]);
  });

  it('handles exact-fit length', () => {
    expect(compressBarSeries([1, 2, 3], 3)).toEqual([1, 2, 3]);
  });
});
