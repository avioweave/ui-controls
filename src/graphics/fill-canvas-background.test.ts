// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { fillCanvasBackground } from './fill-canvas-background.ts';

describe('fillCanvasBackground', () => {
  it('paints the full surface with the chart background', () => {
    const fillRect = vi.fn();
    const context = {
      fillStyle: '',
      fillRect,
    } as unknown as CanvasRenderingContext2D;

    fillCanvasBackground(context, 120, 80);

    expect(typeof context.fillStyle).toBe('string');
    expect(fillRect).toHaveBeenCalledWith(0, 0, 120, 80);
  });
});
