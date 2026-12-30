import { describe, expect, it, vi } from 'vitest';
import { useSelectedCanvasRenderer } from './use-selected-canvas-renderer.ts';

const { useCanvasRenderMock } = vi.hoisted(() => ({
  useCanvasRenderMock: vi.fn(),
}));

vi.mock('./use-canvas-render.ts', () => ({
  useCanvasRender: useCanvasRenderMock,
}));

describe('use-selected-canvas-renderer', () => {
  it('routes rendering to the active renderer and forwards dependencies', () => {
    const alpha = vi.fn<(canvas: HTMLCanvasElement) => void>();
    const beta = vi.fn<(canvas: HTMLCanvasElement) => void>();
    const canvas = {} as HTMLCanvasElement;
    const canvasRef = { current: canvas };

    useSelectedCanvasRenderer<'alpha' | 'beta'>({
      activeId: 'beta',
      canvasRef,
      dependencies: [7, 'seed'],
      isEnabled: false,
      renderers: {
        alpha,
        beta,
      },
    });

    expect(useCanvasRenderMock).toHaveBeenCalledTimes(1);
    const [receivedCanvasRef, receivedDependencies, render, isEnabled] =
      useCanvasRenderMock.mock.calls[0] as [
        typeof canvasRef,
        readonly unknown[],
        (canvas: HTMLCanvasElement) => void,
        boolean,
      ];

    expect(receivedCanvasRef).toBe(canvasRef);
    expect(receivedDependencies).toEqual(['beta', 7, 'seed']);
    expect(isEnabled).toBe(false);

    render(canvas);

    expect(alpha).not.toHaveBeenCalled();
    expect(beta).toHaveBeenCalledWith(canvas);
  });

  it('defaults rendering to enabled', () => {
    const alpha = vi.fn<(canvas: HTMLCanvasElement) => void>();

    useSelectedCanvasRenderer({
      activeId: 'alpha',
      canvasRef: { current: null },
      dependencies: [],
      renderers: {
        alpha,
      },
    });

    const lastCall = useCanvasRenderMock.mock.calls.at(-1);
    expect(lastCall?.[3]).toBe(true);
  });
});
