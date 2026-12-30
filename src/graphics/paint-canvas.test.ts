import { describe, expect, it, vi } from 'vitest';
import { paintCanvas } from './paint-canvas.ts';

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

describe('paintCanvas', () => {
  it('paints pixels and prepares high-dpi canvas sizing', () => {
    const context = createContext();
    const canvas = createCanvas(context);
    window.devicePixelRatio = 2;

    paintCanvas(canvas, 2, 1, () => [10, 20, 30]);

    expect(canvas.width).toBe(4);
    expect(canvas.height).toBe(2);
    expect(context.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
    expect(context.putImageData).toHaveBeenCalledTimes(1);
  });
});

describe('paintCanvas fallbacks', () => {
  it('does nothing when the canvas has no 2d context', () => {
    const canvas = {
      getContext: vi.fn(() => null),
      style: {},
      width: 0,
      height: 0,
    } as unknown as HTMLCanvasElement;

    paintCanvas(canvas, 2, 1, () => [10, 20, 30]);

    expect(canvas.width).toBe(0);
  });

  it('falls back to a device pixel ratio of one', () => {
    const context = createContext();
    const canvas = createCanvas(context);
    const originalRatio = window.devicePixelRatio;
    window.devicePixelRatio = 0;

    paintCanvas(canvas, 4, 2, () => [1, 2, 3]);

    expect(canvas.width).toBe(4);
    expect(context.setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);

    window.devicePixelRatio = originalRatio;
  });
});
