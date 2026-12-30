import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useGestureAbort } from '../internal/use-gesture-abort.ts';
import './horizontal-swipe-control.css';

export type HorizontalSwipe = {
  direction: 'left' | 'right';
  /** Absolute horizontal displacement, normalized to the control width. */
  amount: number;
};

/**
 * Adds a horizontal drag to canvas content without taking ordinary taps from
 * the content it wraps. `onChange` is called continuously after the threshold.
 */
export function HorizontalSwipeControl(props: {
  children: ReactNode;
  onChange: (swipe: HorizontalSwipe | null) => void;
  threshold?: number;
  disabled?: boolean;
  className?: string;
}) {
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ pointerId: number; startX: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const finish = useCallback(
    (notify: boolean) => {
      if (pointerRef.current === null) return;
      pointerRef.current = null;
      setDragging(false);
      if (notify) props.onChange(null);
    },
    [props]
  );

  // gesture-abort: this momentary control has no value to restore; null stops it.
  useGestureAbort(dragging, () => {
    const pointer = pointerRef.current;
    const surface = surfaceRef.current;
    if (pointer && surface?.hasPointerCapture(pointer.pointerId)) {
      surface.releasePointerCapture(pointer.pointerId);
    }
    finish(true);
  });

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (props.disabled || pointerRef.current !== null || !event.isPrimary)
      return;
    // Do not prevent this event: the wrapped canvas and its controls retain
    // their native tap/click behaviour until this becomes a drag.
    pointerRef.current = { pointerId: event.pointerId, startX: event.clientX };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current;
    if (pointer?.pointerId !== event.pointerId || props.disabled) return;

    const delta = event.clientX - pointer.startX;
    const threshold = props.threshold ?? 8;
    if (!dragging && Math.abs(delta) < threshold) return;

    if (!dragging) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    // Once it is a drag, suppress selection and keep the browser from turning
    // it into a compatibility mouse gesture. A short tap never reaches here.
    event.preventDefault();
    const width = Math.max(
      event.currentTarget.getBoundingClientRect().width,
      1
    );
    props.onChange({
      direction: delta < 0 ? 'left' : 'right',
      amount: Math.min(Math.abs(delta) / width, 1),
    });
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerRef.current?.pointerId !== event.pointerId) return;
    if (dragging) event.currentTarget.releasePointerCapture(event.pointerId);
    finish(dragging);
  };

  return (
    <div
      ref={surfaceRef}
      className={joinClassNames(
        'kglab-horizontal-swipe-control',
        dragging && 'is-dragging',
        props.disabled && 'kglab-horizontal-swipe-control--disabled',
        props.className
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {props.children}
    </div>
  );
}
