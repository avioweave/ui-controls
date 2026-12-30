// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { getChartBounds } from './chart-bounds.ts';
import { drawGrid, drawHorizontalGridLines } from './draw-grid.ts';

function makeContext() {
  const stroke = vi.fn();
  const context = {
    strokeStyle: '',
    lineWidth: 0,
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke,
  } as unknown as CanvasRenderingContext2D;

  return { context, stroke };
}

describe('drawHorizontalGridLines', () => {
  it('strokes one line per requested division boundary', () => {
    const { context, stroke } = makeContext();

    drawHorizontalGridLines(context, 200, 100, getChartBounds(200, 100), 4);

    expect(stroke).toHaveBeenCalledTimes(5);
  });
});

describe('drawGrid', () => {
  it('strokes a vertical and horizontal line per division boundary', () => {
    const { context, stroke } = makeContext();

    drawGrid(context, 200, 100, getChartBounds(200, 100), 2);

    expect(stroke).toHaveBeenCalledTimes(6);
  });
});
