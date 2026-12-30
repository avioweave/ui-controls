import { describe, expect, it, vi } from 'vitest';
import { clearCanvas } from './clear-canvas.ts';
import { prepareCanvas } from './prepare-canvas.ts';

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

describe('clearCanvas', () => {
  it('clears and prepares the canvas when a context exists', () => {
    const context = createContext();
    const canvas = createCanvas(context);

    expect(prepareCanvas(canvas, 10, 5)).toBe(context);
    clearCanvas(canvas);

    expect(context.clearRect).toHaveBeenCalled();
  });
});

describe('clearCanvas without a context', () => {
  it('does nothing when the canvas has no 2d context', () => {
    const getContext = vi.fn(() => null);
    const canvas = {
      getContext,
      style: {},
      width: 10,
      height: 10,
    } as unknown as HTMLCanvasElement;

    clearCanvas(canvas);

    expect(getContext).toHaveBeenCalledWith('2d');
  });
});
