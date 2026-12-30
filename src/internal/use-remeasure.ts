import { useEffect } from 'react';
import type { RefObject } from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';

/**
 * Re-run a measurement whenever the layout it read could have moved.
 *
 * A `getBoundingClientRect()` is a snapshot. Every control here that keeps one
 * re-took it when a prop changed - the active tab, the popover opening - and a
 * prop is not what invalidates a measurement. A window resize, a collapsing
 * sidebar, a webfont swapping in and reflowing the labels: none of those touch
 * a prop, and all of them move the box that was measured.
 *
 * The three signals, and why each is here rather than folded into the others:
 *
 * - a `ResizeObserver` on `target`, for the box changing size where the window
 *   did not - a panel dragged wider, a flex sibling appearing;
 * - `resize` on the window, for the viewport-relative reads (`innerWidth`,
 *   `innerHeight`) that no element observer can see;
 * - `scroll` in the capture phase, because a scroll moves an element's
 *   viewport coordinates without resizing anything, and the ancestor doing the
 *   scrolling is not knowable from here.
 *
 * `measure` and `target` are both held in refs rather than listed as
 * dependencies. A caller writing either inline would otherwise re-subscribe on
 * every render of its host - tearing down the observer and building it again,
 * per frame, for a subscription that never changed. That is the lever
 * `check:timed-effect-identity` exists to remove, and it caught this hook.
 */
export function useRemeasure(
  measure: () => void,
  enabled = true,
  target?: RefObject<Element | null>
) {
  const measureRef = useLatestRef(measure);
  const targetRef = useLatestRef(target);

  useEffect(() => {
    if (!enabled) return;

    let frame = 0;
    const schedule = () => {
      if (frame !== 0) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measureRef.current();
      });
    };

    window.addEventListener('resize', schedule);
    // Capture: a scroll on an ancestor does not bubble to the window.
    window.addEventListener('scroll', schedule, { capture: true });

    const element = targetRef.current?.current ?? null;
    const observer =
      element !== null && typeof ResizeObserver === 'function'
        ? new ResizeObserver(schedule)
        : null;
    if (observer !== null && element !== null) observer.observe(element);

    return () => {
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, { capture: true });
      observer?.disconnect();
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [enabled, measureRef, targetRef]);
}
