import type { Dispatch, RefObject, SetStateAction } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';
import { usePrefersReducedMotion } from '../hooks/use-media-query.ts';
import { frameDeltaSeconds } from '../internal/frame-delta.ts';
import { useGestureAbort } from '../internal/use-gesture-abort.ts';

export type XYOffset = {
  x: number;
  y: number;
};

export function usePannableAnimatedOffset(options: {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  isEnabled: boolean;
  offset: XYOffset;
  setOffset: Dispatch<SetStateAction<XYOffset>>;
  getZoom: () => number;
  autoPanXPerSecond?: number;
}) {
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startOffset: XYOffset;
  } | null>(null);
  const offsetRef = useLatestRef(options.offset);
  const setOffsetRef = useLatestRef(options.setOffset);
  const getZoomRef = useLatestRef(options.getZoom);
  const [isDragging, setIsDragging] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (
      !options.isEnabled ||
      !options.autoPanXPerSecond ||
      isDragging ||
      reducedMotion
    ) {
      return;
    }

    let frameId = 0;
    let lastTime = window.performance.now();
    const perSecond = options.autoPanXPerSecond;

    const step = (time: number) => {
      const deltaSeconds = frameDeltaSeconds(time, lastTime);
      lastTime = time;
      setOffsetRef.current((current) => ({
        x: current.x + deltaSeconds * perSecond,
        y: current.y,
      }));
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
    // `lastTime` only exists between this effect starting and its cleanup, so a
    // restart drops however much real time had passed since the last frame. The
    // caller's `setOffset` is read through its ref rather than listed here: an
    // inline setter would otherwise restart the loop on every render of the
    // host and the pan would run at whatever fraction of its rate the host's
    // render cadence left intact.
  }, [isDragging, options.autoPanXPerSecond, options.isEnabled, reducedMotion]);

  useEffect(() => {
    if (!options.isEnabled) {
      dragStateRef.current = null;
      setIsDragging(false);
      return;
    }

    const canvas = options.canvasRef.current;
    if (!canvas) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      // Move and release already ask whose pointer they are; without the same
      // question here a second finger takes the pan over from its own origin
      // and the first finger's release finds nothing of its own to end.
      if (dragStateRef.current !== null) {
        return;
      }

      // A pan is a drag: without this the press also starts a text selection,
      // and the capture drags it over everything around the canvas. A canvas
      // is not focusable, so no focus is lost by cancelling it.
      event.preventDefault();
      canvas.setPointerCapture(event.pointerId);
      dragStateRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startOffset: offsetRef.current,
      };
      setIsDragging(true);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const dragState = dragStateRef.current;
      if (dragState?.pointerId !== event.pointerId) {
        return;
      }

      const zoom = Math.max(1, getZoomRef.current());
      const deltaX = (event.clientX - dragState.startX) / zoom;
      const deltaY = (event.clientY - dragState.startY) / zoom;
      setOffsetRef.current({
        x: dragState.startOffset.x - deltaX,
        y: dragState.startOffset.y - deltaY,
      });
    };

    const endDrag = (event: PointerEvent) => {
      const dragState = dragStateRef.current;
      if (dragState?.pointerId !== event.pointerId) {
        return;
      }

      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }

      dragStateRef.current = null;
      setIsDragging(false);
    };

    // A pan is press-and-hold, and the platform reads a held or right press as
    // a request for its own menu. The menu takes the pointer and keeps the
    // release that would have ended the pan.
    const suppressContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };

    canvas.addEventListener('contextmenu', suppressContextMenu);
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    return () => {
      canvas.removeEventListener('contextmenu', suppressContextMenu);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', endDrag);
      canvas.removeEventListener('pointercancel', endDrag);
    };
  }, [
    options.canvasRef,
    options.isEnabled,
    getZoomRef,
    offsetRef,
    setOffsetRef,
  ]);

  // Escape puts the pan back where the press found it. The canvas element is
  // reached through the drag state rather than the ref so the capture is
  // released by the same element that took it.
  useGestureAbort(isDragging, () => {
    const dragState = dragStateRef.current;
    if (dragState === null) return;
    const canvas = options.canvasRef.current;
    if (canvas?.hasPointerCapture(dragState.pointerId) === true) {
      canvas.releasePointerCapture(dragState.pointerId);
    }
    setOffsetRef.current(dragState.startOffset);
    dragStateRef.current = null;
    setIsDragging(false);
  });

  return {
    isDragging,
  };
}
