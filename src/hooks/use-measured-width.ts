import { useEffect, useRef, useState } from 'react';

export function useMeasuredWidth<TElement extends HTMLElement>(
  minWidth: number,
  isEnabled = true
) {
  const elementRef = useRef<TElement | null>(null);
  const [width, setWidth] = useState(minWidth);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const element = elementRef.current;
    if (!element) {
      return;
    }

    let animationFrameId = 0;
    const updateWidth = () => {
      const nextWidth = Math.max(minWidth, Math.floor(element.clientWidth));
      setWidth((currentWidth) =>
        currentWidth === nextWidth ? currentWidth : nextWidth
      );
    };
    const scheduleWidthUpdate = () => {
      if (animationFrameId !== 0) {
        return;
      }
      animationFrameId = window.requestAnimationFrame(() => {
        animationFrameId = 0;
        updateWidth();
      });
    };

    scheduleWidthUpdate();
    const observer = new ResizeObserver(scheduleWidthUpdate);
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (animationFrameId !== 0) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isEnabled, minWidth]);

  return [elementRef, width] as const;
}
