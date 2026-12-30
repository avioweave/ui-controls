import { useEffect } from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';
import { hasCommandModifier } from './keyboard-modifiers.ts';
import { isComposingKeyEvent } from './keyboard-target.ts';

/**
 * Escape, while a pointer gesture is live, means "put it back".
 *
 * A drag is the one interaction in a UI with no undo built into it: the value
 * is already the value by the time the button comes up, and the only record of
 * what it used to be is whatever the surface wrote down at `pointerdown`. Every
 * application that takes dragging seriously answers this the same way, and the
 * user tries it without being told to.
 *
 * Three details are not optional:
 *
 *   - **`window`, not the element.** The pointer is captured; focus is wherever
 *     it was before the press, which on a canvas or a title bar is somewhere
 *     else entirely. An element listener would never hear the key.
 *   - **Only while the gesture is live.** Escape belongs to the dialog, the
 *     menu, the toast — until a drag starts, and again the moment it ends.
 *     Registering it for the life of the component takes it from them.
 *   - **In the capture phase, and stopped.** A drag inside a dialog is the case
 *     that matters: the same key that takes the drag back would otherwise reach
 *     the dialog behind it and close the whole thing, which is not an undo but
 *     a larger commit.
 */
export function useGestureAbort(active: boolean, abort: () => void) {
  const abortRef = useLatestRef(abort);

  useEffect(() => {
    if (!active) return;

    const onKeyDown = (event: KeyboardEvent) => {
      // Auto-repeat on a held Escape would abort a gesture that is already
      // over, and the modifiers are aimed past this control as everywhere else.
      if (event.repeat || hasCommandModifier(event)) return;
      // This listener captures and calls `stopPropagation()`, so an unguarded
      // `Escape` is taken before the IME's own handling ever sees it.
      if (isComposingKeyEvent(event)) return;
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      abortRef.current();
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [active, abortRef]);
}
