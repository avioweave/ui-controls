import type { DependencyList, RefObject } from 'react';
import { useSelectedCanvasRenderer } from '../graphics/use-selected-canvas-renderer.ts';

export function useAnalysisChartSurface<TId extends string>(options: {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  activeId: TId;
  frameWidth: number;
  isEnabled: boolean;
  dependencies: DependencyList;
  renderers: Record<TId, (canvas: HTMLCanvasElement) => void>;
}) {
  useSelectedCanvasRenderer({
    canvasRef: options.canvasRef,
    activeId: options.activeId,
    dependencies: [options.frameWidth, ...options.dependencies],
    renderers: options.renderers,
    isEnabled: options.isEnabled,
  });
}
