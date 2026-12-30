// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  CHART_BACKGROUND,
  CHART_POINT_FILL,
  DEFAULT_CHART_PADDING,
  FRAME_STROKE,
  GRID_STROKE,
  MARKER_STROKE,
  resolveChartColors,
} from './chart-drawing.ts';

describe('chart drawing tokens', () => {
  it('exposes canvas paint styles', () => {
    for (const token of [
      CHART_BACKGROUND,
      GRID_STROKE,
      FRAME_STROKE,
      MARKER_STROKE,
      CHART_POINT_FILL,
    ]) {
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
    }
  });

  it('exposes a padding box with all four sides', () => {
    for (const side of ['top', 'right', 'bottom', 'left'] as const) {
      expect(typeof DEFAULT_CHART_PADDING[side]).toBe('number');
    }
  });

  it('falls back to defaults when no theme ancestor exists', () => {
    const colors = resolveChartColors(null);

    expect(colors.background).toBe(CHART_BACKGROUND);
    expect(colors.grid).toBe(GRID_STROKE);
    expect(colors.frame).toBe(FRAME_STROKE);
    expect(colors.marker).toBe(MARKER_STROKE);
    expect(colors.point).toBe(CHART_POINT_FILL);
  });

  it('falls back to defaults for empty theme tokens', () => {
    const theme = {} as Element;
    vi.stubGlobal('getComputedStyle', () => ({
      getPropertyValue: () => '',
    }));

    const colors = resolveChartColors({
      closest: () => theme,
    } as unknown as Element);

    expect(colors).toEqual({
      background: CHART_BACKGROUND,
      grid: GRID_STROKE,
      frame: FRAME_STROKE,
      marker: MARKER_STROKE,
      point: CHART_POINT_FILL,
    });
    vi.unstubAllGlobals();
  });
});
