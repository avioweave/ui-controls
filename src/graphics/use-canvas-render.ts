import type { DependencyList, RefObject } from 'react';
import { useEffect } from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';

export function useCanvasRender(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  dependencies: DependencyList,
  render: (canvas: HTMLCanvasElement) => void,
  isEnabled = true
) {
  const renderRef = useLatestRef(render);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let animationFrameId = 0;
    animationFrameId = window.requestAnimationFrame(() => {
      animationFrameId = 0;
      renderRef.current(canvas);
    });

    return () => {
      if (animationFrameId !== 0) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [canvasRef, isEnabled, ...dependencies]);
}
