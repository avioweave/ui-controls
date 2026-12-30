import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useGestureAbort } from './use-gesture-abort.ts';

const escape = (init: KeyboardEventInit = {}) =>
  new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
    ...init,
  });

describe('useGestureAbort', () => {
  it('aborts on Escape while the gesture is live', () => {
    const abort = vi.fn();
    renderHook(() => useGestureAbort(true, abort));

    window.dispatchEvent(escape());

    expect(abort).toHaveBeenCalledTimes(1);
  });

  it('is silent while no gesture is running', () => {
    const abort = vi.fn();
    renderHook(() => useGestureAbort(false, abort));

    window.dispatchEvent(escape());

    expect(abort).not.toHaveBeenCalled();
  });

  /**
   * The dialog behind the drag is the case: it listens where every dismissable
   * thing listens, on the way back up. A window listener added without
   * `capture` runs after that one, so the key has already closed the dialog by
   * the time the drag hears about it - which is why the event is dispatched
   * from an element in the document rather than at `window`.
   */
  it('stops the key so nothing behind the gesture reads it too', () => {
    const behind = vi.fn();
    const target = document.createElement('div');
    document.body.append(target);
    document.addEventListener('keydown', behind);
    renderHook(() => useGestureAbort(true, vi.fn()));

    const event = escape();
    target.dispatchEvent(event);

    expect(behind).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
    document.removeEventListener('keydown', behind);
    target.remove();
  });

  it('leaves every other key alone', () => {
    const abort = vi.fn();
    renderHook(() => useGestureAbort(true, abort));

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    expect(abort).not.toHaveBeenCalled();
  });

  it.each(['ctrlKey', 'metaKey', 'altKey'] as const)(
    'leaves %s+Escape to whoever it was aimed at',
    (modifier) => {
      const abort = vi.fn();
      renderHook(() => useGestureAbort(true, abort));

      window.dispatchEvent(escape({ [modifier]: true }));

      expect(abort).not.toHaveBeenCalled();
    }
  );

  it('aborts once for a held Escape, not once per repeat', () => {
    const abort = vi.fn();
    renderHook(() => useGestureAbort(true, abort));

    window.dispatchEvent(escape());
    window.dispatchEvent(escape({ repeat: true }));
    window.dispatchEvent(escape({ repeat: true }));

    expect(abort).toHaveBeenCalledTimes(1);
  });

  it('calls the latest abort without re-registering the listener', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(
      ({ abort }: { abort: () => void }) => useGestureAbort(true, abort),
      { initialProps: { abort: first } }
    );

    rerender({ abort: second });
    window.dispatchEvent(escape());

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('gives Escape back when the gesture ends', () => {
    const abort = vi.fn();
    const { rerender } = renderHook(
      ({ active }: { active: boolean }) => useGestureAbort(active, abort),
      { initialProps: { active: true } }
    );

    rerender({ active: false });
    window.dispatchEvent(escape());

    expect(abort).not.toHaveBeenCalled();
  });

  it('gives Escape back on unmount', () => {
    const abort = vi.fn();
    const { unmount } = renderHook(() => useGestureAbort(true, abort));

    unmount();
    window.dispatchEvent(escape());

    expect(abort).not.toHaveBeenCalled();
  });

  it('leaves the Escape that dismisses an IME candidate to the IME', () => {
    const abort = vi.fn();
    renderHook(() => useGestureAbort(true, abort));

    // This listener captures and calls stopPropagation, so an unguarded press
    // is taken before anything else in the page sees it.
    const event = escape({ isComposing: true });
    window.dispatchEvent(event);

    expect(abort).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });
});
