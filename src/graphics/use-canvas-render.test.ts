import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCanvasRender } from './use-canvas-render.ts';

const { useEffectMock, useLatestRefMock } = vi.hoisted(() => ({
  useEffectMock:
    vi.fn<
      (
        effect: () => void | (() => void),
        dependencies: readonly unknown[]
      ) => void
    >(),
  useLatestRefMock: vi.fn<<TValue>(value: TValue) => { current: TValue }>(),
}));

vi.mock('react', () => ({
  useEffect: useEffectMock,
}));

vi.mock('../hooks/use-latest-ref.ts', () => ({
  useLatestRef: useLatestRefMock,
}));

describe('use-canvas-render', () => {
  let cleanup: (() => void) | void;
  const originalRequestAnimationFrame =
    window.requestAnimationFrame.bind(window);
  const originalCancelAnimationFrame = window.cancelAnimationFrame.bind(window);

  beforeEach(() => {
    cleanup = undefined;
    useEffectMock.mockReset();
    useLatestRefMock.mockReset();
    useLatestRefMock.mockImplementation((value) => ({ current: value }));
    useEffectMock.mockImplementation((effect) => {
      cleanup = effect();
    });
  });

  it('renders against the current canvas on the next animation frame', () => {
    const render = vi.fn<(canvas: HTMLCanvasElement) => void>();
    const canvas = {} as HTMLCanvasElement;

    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    };

    useCanvasRender({ current: canvas }, [7], render);

    expect(render).toHaveBeenCalledTimes(1);
    expect(render).toHaveBeenCalledWith(canvas);
  });

  it('cancels the frame when the effect is cleaned up early', () => {
    const render = vi.fn<(canvas: HTMLCanvasElement) => void>();
    const cancelAnimationFrame = vi.fn();
    const canvas = {} as HTMLCanvasElement;

    window.requestAnimationFrame = vi
      .fn<typeof window.requestAnimationFrame>()
      .mockReturnValue(17);
    window.cancelAnimationFrame = cancelAnimationFrame;

    useCanvasRender({ current: canvas }, [7], render);
    cleanup?.();

    expect(cancelAnimationFrame).toHaveBeenCalledWith(17);
    expect(render).not.toHaveBeenCalled();
  });

  it('skips scheduling when disabled or when no canvas exists', () => {
    const render = vi.fn<(canvas: HTMLCanvasElement) => void>();
    const requestAnimationFrame = vi.fn<typeof window.requestAnimationFrame>();

    window.requestAnimationFrame = requestAnimationFrame;

    useCanvasRender({ current: null }, [7], render);
    useCanvasRender({ current: {} as HTMLCanvasElement }, [7], render, false);

    expect(requestAnimationFrame).not.toHaveBeenCalled();
    expect(render).not.toHaveBeenCalled();
  });

  afterEach(() => {
    window.requestAnimationFrame = originalRequestAnimationFrame;
    window.cancelAnimationFrame = originalCancelAnimationFrame;
  });
});
