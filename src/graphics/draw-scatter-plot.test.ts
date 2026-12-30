// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { drawScatterPlot } from './draw-scatter-plot.ts';

describe('drawScatterPlot', () => {
  it('does nothing when the canvas has no 2d context', () => {
    const canvas = {
      width: 0,
      height: 0,
      style: {} as CSSStyleDeclaration,
      getContext: vi.fn(() => null),
    } as unknown as HTMLCanvasElement;

    expect(() =>
      drawScatterPlot(canvas, {
        width: 200,
        height: 100,
        points: [{ x: 0.5, y: 0.5 }],
      })
    ).not.toThrow();
  });
});
