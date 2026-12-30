import type { DependencyList, RefObject } from 'react';
import { useCanvasRender } from './use-canvas-render.ts';

export function useSelectedCanvasRenderer<TId extends string>(options: {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  dependencies: DependencyList;
  activeId: TId;
  renderers: Record<TId, (canvas: HTMLCanvasElement) => void>;
  isEnabled?: boolean;
}) {
  useCanvasRender(
    options.canvasRef,
    [options.activeId, ...options.dependencies],
    (canvas) => {
      options.renderers[options.activeId](canvas);
    },
    options.isEnabled ?? true
  );
}
