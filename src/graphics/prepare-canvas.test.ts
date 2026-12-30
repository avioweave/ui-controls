import { describe, expect, it, vi } from 'vitest';
import { prepareCanvas } from './prepare-canvas.ts';

function makeCanvas(context: unknown) {
  return {
    width: 0,
    height: 0,
    style: {} as CSSStyleDeclaration,
    getContext: vi.fn(() => context),
  } as unknown as HTMLCanvasElement;
}

describe('prepareCanvas', () => {
  it('sizes the backing store for the device pixel ratio', () => {
    const context = { setTransform: vi.fn(), clearRect: vi.fn() };
    const canvas = makeCanvas(context);
    const dpr = window.devicePixelRatio || 1;

    const result = prepareCanvas(canvas, 100, 50);

    expect(canvas.width).toBe(100 * dpr);
    expect(canvas.height).toBe(50 * dpr);
    expect(canvas.style.width).toBe('100px');
    expect(canvas.style.height).toBe('50px');
    expect(context.setTransform).toHaveBeenCalledWith(dpr, 0, 0, dpr, 0, 0);
    expect(context.clearRect).toHaveBeenCalledWith(0, 0, 100, 50);
    expect(result).toBe(context);
  });

  it('returns null when no 2d context is available', () => {
    expect(prepareCanvas(makeCanvas(null), 10, 10)).toBeNull();
  });
});
