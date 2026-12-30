import { describe, expect, it, vi } from 'vitest';
import { useAnalysisChartSurface } from './use-analysis-chart-surface.ts';

const { useSelectedCanvasRendererMock } = vi.hoisted(() => ({
  useSelectedCanvasRendererMock: vi.fn(),
}));

vi.mock('../graphics/use-selected-canvas-renderer.ts', () => ({
  useSelectedCanvasRenderer: useSelectedCanvasRendererMock,
}));

describe('use-analysis-chart-surface', () => {
  it('adds frame width to the selected renderer dependencies', () => {
    const alpha = vi.fn<(canvas: HTMLCanvasElement) => void>();
    const beta = vi.fn<(canvas: HTMLCanvasElement) => void>();
    const canvasRef = { current: null };

    useAnalysisChartSurface<'alpha' | 'beta'>({
      activeId: 'alpha',
      canvasRef,
      dependencies: ['seed', 7],
      frameWidth: 640,
      isEnabled: true,
      renderers: {
        alpha,
        beta,
      },
    });

    expect(useSelectedCanvasRendererMock).toHaveBeenCalledTimes(1);
    expect(useSelectedCanvasRendererMock).toHaveBeenCalledWith({
      activeId: 'alpha',
      canvasRef,
      dependencies: [640, 'seed', 7],
      isEnabled: true,
      renderers: {
        alpha,
        beta,
      },
    });
  });
});
