// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getChartBounds } from './chart-bounds.ts';

describe('getChartBounds', () => {
  it('subtracts the default padding from the canvas size', () => {
    const bounds = getChartBounds(200, 100);

    expect(bounds.chartWidth).toBe(
      200 - bounds.padding.left - bounds.padding.right
    );
    expect(bounds.chartHeight).toBe(
      100 - bounds.padding.top - bounds.padding.bottom
    );
    expect(bounds.chartWidth).toBeGreaterThan(0);
    expect(bounds.chartHeight).toBeGreaterThan(0);
  });

  it('honours an explicit padding box', () => {
    const bounds = getChartBounds(200, 100, {
      top: 5,
      right: 5,
      bottom: 5,
      left: 5,
    });

    expect(bounds.chartWidth).toBe(190);
    expect(bounds.chartHeight).toBe(90);
  });
});
