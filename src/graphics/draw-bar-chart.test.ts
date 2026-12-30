import { describe, expect, it, vi } from 'vitest';
import { drawBarChart } from './draw-bar-chart.ts';
import { drawScatterPlot } from './draw-scatter-plot.ts';

function createContext() {
  return {
    beginPath: vi.fn(),
    clearRect: vi.fn(),
    createImageData: vi.fn((width: number, height: number) => ({
      data: new Uint8ClampedArray(width * height * 4),
    })),
    fillRect: vi.fn(),
    lineTo: vi.fn(),
    moveTo: vi.fn(),
    putImageData: vi.fn(),
    setTransform: vi.fn(),
    stroke: vi.fn(),
    strokeRect: vi.fn(),
    imageSmoothingEnabled: true,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
  };
}

function createCanvas(context: ReturnType<typeof createContext>) {
  return {
    getContext: vi.fn(() => context),
    style: {},
    width: 0,
    height: 0,
  } as unknown as HTMLCanvasElement;
}

describe('drawBarChart and drawScatterPlot', () => {
  it('draws bar and scatter charts through the prepared context', () => {
    const context = createContext();
    const canvas = createCanvas(context);

    drawBarChart(canvas, {
      width: 120,
      height: 80,
      bars: [1, 2, 3],
      horizontalMarkerValue: 2,
      verticalMarkerRatio: 0.5,
    });
    drawScatterPlot(canvas, {
      width: 120,
      height: 80,
      points: [{ x: 0.25, y: 0.75 }],
    });

    expect(context.fillRect).toHaveBeenCalled();
    expect(context.strokeRect).toHaveBeenCalled();
  });
});

describe('drawBarChart fallbacks', () => {
  it('does nothing when the canvas has no 2d context', () => {
    const canvas = {
      getContext: vi.fn(() => null),
      style: {},
      width: 0,
      height: 0,
    } as unknown as HTMLCanvasElement;

    drawBarChart(canvas, { width: 10, height: 10, bars: [1] });
    drawScatterPlot(canvas, {
      width: 10,
      height: 10,
      points: [{ x: 0, y: 0 }],
    });

    expect(canvas.width).toBe(0);
  });

  it('treats an all-zero bar series as a unit peak', () => {
    const context = createContext();
    const canvas = createCanvas(context);

    drawBarChart(canvas, { width: 100, height: 60, bars: [0, 0, 0] });

    expect(context.fillRect).toHaveBeenCalled();
    for (const call of context.fillRect.mock.calls.slice(1)) {
      expect(call[3]).toBe(0);
    }
  });
});
