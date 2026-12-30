import type { DependencyList, RefObject } from 'react';
import { renderChartSpec } from '../graphics/chart-spec-factories.ts';
import type { ChartRendererSpec } from '../graphics/chart-renderer-types.ts';
import { useCanvasRender } from '../graphics/use-canvas-render.ts';

export function useAnalysisChartSurfaceSpecs<TId extends string>(options: {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  activeId: TId;
  frameWidth: number;
  isEnabled: boolean;
  dependencies: DependencyList;
  specs: Record<TId, ChartRendererSpec>;
}) {
  useCanvasRender(
    options.canvasRef,
    [options.activeId, options.frameWidth, ...options.dependencies],
    (canvas) => {
      renderChartSpec(canvas, options.specs[options.activeId]);
    },
    options.isEnabled
  );
}
