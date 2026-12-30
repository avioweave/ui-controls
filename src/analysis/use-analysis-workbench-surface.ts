import { useRef } from 'react';
import { useResponsiveSurfaceState } from '../hooks/use-responsive-surface-state.ts';

export function useAnalysisWorkbenchSurface(input: {
  minWidth: number;
  isActive: boolean;
  suspendWhenDocumentHidden?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { frameRef, frameWidth, isSurfaceEnabled } =
    useResponsiveSurfaceState<HTMLDivElement>(
      input.minWidth,
      input.isActive,
      input.suspendWhenDocumentHidden ?? true
    );

  return {
    canvasRef,
    frameRef,
    frameWidth,
    isSurfaceEnabled,
  } as const;
}
