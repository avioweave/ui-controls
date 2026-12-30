import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';

/**
 * Give focus back to whatever had it before this layer took it.
 *
 * A layer that moves focus into itself has borrowed the one focus ring the
 * document has. Closing it destroys the element holding that ring, and the
 * browser's answer to "what now" is `<body>` - so a keyboard player who opened
 * a menu from the fourth control in a toolbar comes back to the top of the
 * page. A pointer user never sees it, which is why it survives review: the
 * click that dismisses the layer also names the next thing to focus.
 *
 * Save and restore, not "focus the trigger". The opener is not always a ref
 * the layer has, and the thing that had focus is not always the opener - a
 * context menu raised with the keyboard from a grid cell should come back to
 * the cell, not to whatever button the grid mounted first.
 *
 * ## The capture is in render, and it has to be
 *
 * React runs child effects before parent ones. A layer whose items focus
 * themselves on mount - a menu with a roving tab stop, anything driven by a
 * `focused` prop - has already moved the ring by the time any effect of the
 * layer itself runs, so an effect that reads `document.activeElement` reads
 * the layer's own first item and "restores" focus to a node that is being
 * unmounted. Render is the last point that is strictly before the children.
 *
 * Writing a ref in render is safe here because the write is guarded by the
 * closed-to-open edge and reads state outside React: two render passes of the
 * same commit see the same `activeElement`, because nothing has committed
 * between them.
 */
export function useReturnedFocus(
  /**
   * What to focus when the layer opens. Omit it for a layer whose own items
   * take focus; the return half works either way.
   */
  initial?: RefObject<HTMLElement | null> | (() => HTMLElement | null),
  enabled = true,
  /**
   * Asked in the cleanup, before the ring is handed back. Omit it for a layer
   * that took focus on open - it holds the ring by construction, so there is
   * nothing to ask. A layer that only *may* hold it answers here instead of
   * having the cleanup read `document.activeElement`: by then a browser has
   * already unwound focus out of an `inert` subtree to `<body>`, so the read
   * is false in exactly the case the restore exists for.
   */
  shouldRestore?: () => boolean
) {
  const initialRef = useLatestRef(initial);
  const shouldRestoreRef = useLatestRef(shouldRestore);
  const previousRef = useRef<HTMLElement | null>(null);
  const wasEnabled = useRef(false);

  if (enabled && !wasEnabled.current) {
    previousRef.current =
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  }
  wasEnabled.current = enabled;

  useEffect(() => {
    if (!enabled) return;

    const target = initialRef.current;
    const element =
      typeof target === 'function' ? target() : (target?.current ?? null);
    element?.focus();

    return () => {
      const previous = previousRef.current;
      previousRef.current = null;
      if (shouldRestoreRef.current?.() === false) return;
      // No `isConnected` guard: focusing a detached node is already a no-op,
      // so the guard read like a rule and enforced nothing. The whole surface
      // unmounting is the case it looked like it was for, and the browser
      // handles that one on its own.
      previous?.focus();
    };
  }, [enabled, initialRef, shouldRestoreRef]);
}
