import { describe, expect, it, vi } from 'vitest';
import type { renderChartSpec as renderChartSpecType } from '../graphics/chart-spec-factories.ts';
import type { useCanvasRender as useCanvasRenderType } from '../graphics/use-canvas-render.ts';
import { useAnalysisChartSurfaceSpecs } from './use-analysis-chart-surface-specs.ts';

const { renderChartSpecMock, useCanvasRenderMock } = vi.hoisted(() => ({
  renderChartSpecMock: vi.fn<typeof renderChartSpecType>(),
  useCanvasRenderMock: vi.fn<typeof useCanvasRenderType>(),
}));

vi.mock('../graphics/chart-spec-factories.ts', () => ({
  renderChartSpec: renderChartSpecMock,
}));

vi.mock('../graphics/use-canvas-render.ts', () => ({
  useCanvasRender: useCanvasRenderMock,
}));

describe('use-analysis-chart-surface-specs', () => {
  it('renders the active chart spec through the shared canvas hook', () => {
    const canvas = {} as HTMLCanvasElement;
    const canvasRef = { current: canvas };
    const histogram = {
      kind: 'bar' as const,
      input: { width: 320, height: 180, bars: [1, 2, 3] },
    };
    const serial = {
      kind: 'scatter' as const,
      input: { width: 320, height: 180, points: [{ x: 0.1, y: 0.9 }] },
    };

    useAnalysisChartSurfaceSpecs<'histogram' | 'serial'>({
      activeId: 'serial',
      canvasRef,
      dependencies: ['seed', 7],
      frameWidth: 640,
      isEnabled: true,
      specs: {
        histogram,
        serial,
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
    expect(receivedDependencies).toEqual(['serial', 640, 'seed', 7]);
    expect(isEnabled).toBe(true);

    render(canvas);

    expect(renderChartSpecMock).toHaveBeenCalledWith(canvas, serial);
  });
});
