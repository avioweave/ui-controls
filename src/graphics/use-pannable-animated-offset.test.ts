import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePannableAnimatedOffset } from './use-pannable-animated-offset.ts';
import type { XYOffset } from './use-pannable-animated-offset.ts';

const { useEffectMock, useLatestRefMock, useRefMock, useStateMock } =
  vi.hoisted(() => ({
    useEffectMock:
      vi.fn<
        (
          effect: () => void | (() => void),
          dependencies: readonly unknown[]
        ) => void
      >(),
    useLatestRefMock: vi.fn<<TValue>(value: TValue) => { current: TValue }>(),
    useRefMock: vi.fn<<TValue>(value: TValue) => { current: TValue }>(),
    useStateMock:
      vi.fn<
        <TValue>(
          initialValue: TValue | (() => TValue)
        ) => [TValue, (value: TValue) => void]
      >(),
  }));

vi.mock('react', () => ({
  useEffect: useEffectMock,
  useRef: useRefMock,
  useState: useStateMock,
}));

vi.mock('../hooks/use-latest-ref.ts', () => ({
  useLatestRef: useLatestRefMock,
}));

vi.mock('../hooks/use-media-query.ts', () => ({
  usePrefersReducedMotion: () => false,
}));

describe('use-pannable-animated-offset', () => {
  let effectCleanups: ((() => void) | undefined)[];
  let setIsDragging: ReturnType<typeof vi.fn<(value: unknown) => void>>;
  let latestIsDragging: boolean;
  let requestAnimationFrameMock: ReturnType<
    typeof vi.fn<typeof window.requestAnimationFrame>
  >;
  let cancelAnimationFrameMock: ReturnType<
    typeof vi.fn<typeof window.cancelAnimationFrame>
  >;
  let performanceNowMock: ReturnType<typeof vi.fn<() => number>>;
  let setPointerCaptureMock: ReturnType<
    typeof vi.fn<(pointerId: number) => void>
  >;
  let releasePointerCaptureMock: ReturnType<
    typeof vi.fn<(pointerId: number) => void>
  >;

  beforeEach(() => {
    effectCleanups = [];
    latestIsDragging = false;
    setIsDragging = vi.fn((value: unknown) => {
      latestIsDragging = Boolean(value);
    });
    requestAnimationFrameMock = vi.fn<typeof window.requestAnimationFrame>();
    cancelAnimationFrameMock = vi.fn<typeof window.cancelAnimationFrame>();
    performanceNowMock = vi.fn<() => number>().mockReturnValue(100);
    setPointerCaptureMock = vi.fn<(pointerId: number) => void>();
    releasePointerCaptureMock = vi.fn<(pointerId: number) => void>();

    useEffectMock.mockReset();
    useEffectMock.mockImplementation((effect) => {
      effectCleanups.push(effect() ?? undefined);
    });
    useLatestRefMock.mockReset();
    useLatestRefMock.mockImplementation((value) => ({ current: value }));
    useRefMock.mockReset();
    useRefMock.mockImplementation((value) => ({ current: value }));
    useStateMock.mockReset();
    useStateMock.mockImplementationOnce((initialValue: unknown) => [
      typeof initialValue === 'function'
        ? (initialValue as () => boolean)()
        : Boolean(initialValue),
      setIsDragging,
    ]);

    window.requestAnimationFrame = requestAnimationFrameMock;
    window.cancelAnimationFrame = cancelAnimationFrameMock;
    window.performance.now = performanceNowMock;
  });

  it('animates the x offset while enabled', () => {
    const setOffset =
      vi.fn<(value: XYOffset | ((current: XYOffset) => XYOffset)) => void>();
    let callCount = 0;

    requestAnimationFrameMock.mockImplementation((callback) => {
      callCount += 1;
      if (callCount === 1) {
        callback(150);
      }
      return 20 + callCount;
    });

    usePannableAnimatedOffset({
      autoPanXPerSecond: 40,
      canvasRef: { current: null },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset,
    });

    expect(setOffset).toHaveBeenCalledTimes(1);
    const update = setOffset.mock.calls[0]?.[0];
    expect(typeof update).toBe('function');
    expect((update as (current: XYOffset) => XYOffset)({ x: 2, y: 3 })).toEqual(
      {
        x: 4,
        y: 3,
      }
    );
    expect(requestAnimationFrameMock).toHaveBeenCalled();
  });

  it("does not let the caller's setter restart the pan loop", () => {
    // `lastTime` only exists between this effect starting and its cleanup, so a
    // restart drops the real time since the last frame. A caller who writes
    // `setOffset={(next) => setOffset(next)}` hands over a new identity on every
    // render, and with the setter in the dependency list the pan ran at
    // whatever fraction of its rate the host's render cadence left intact -
    // measured at exactly half.
    const setOffset =
      vi.fn<(value: XYOffset | ((current: XYOffset) => XYOffset)) => void>();

    requestAnimationFrameMock.mockReturnValue(1);

    usePannableAnimatedOffset({
      autoPanXPerSecond: 40,
      canvasRef: { current: null },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset,
    });

    const panEffect = useEffectMock.mock.calls.find((call) =>
      call[1]?.some((dependency) => dependency === 40)
    );

    expect(panEffect).toBeDefined();
    expect(panEffect?.[1]).not.toContain(setOffset);
    for (const dependency of panEffect?.[1] ?? []) {
      expect(typeof dependency).not.toBe('function');
    }
  });

  it('drives the frame through whichever setter the caller has now', () => {
    // The other half: not depending on the setter is only safe if the frame
    // still reaches the current one rather than the one captured at start.
    const first =
      vi.fn<(value: XYOffset | ((current: XYOffset) => XYOffset)) => void>();
    const second =
      vi.fn<(value: XYOffset | ((current: XYOffset) => XYOffset)) => void>();

    let frame: FrameRequestCallback | undefined;
    requestAnimationFrameMock.mockImplementation((callback) => {
      frame ??= callback;
      return 1;
    });

    const latestRefs: { current: unknown }[] = [];
    useLatestRefMock.mockImplementation((value) => {
      const ref = { current: value };
      latestRefs.push(ref);
      return ref;
    });

    usePannableAnimatedOffset({
      autoPanXPerSecond: 40,
      canvasRef: { current: null },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset: first,
    });

    // The caller re-renders with a fresh inline setter; the running loop keeps
    // its `lastTime` and the ref catches up to the new function.
    for (const ref of latestRefs) {
      if (ref.current === first) ref.current = second;
    }

    frame?.(150);

    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });

  it('bounds the frame the tab spent hidden', () => {
    // requestAnimationFrame stops entirely while the tab is hidden, so the
    // first frame back carries the whole absence in one timestamp. Unbounded,
    // a thirty-second absence at 40 per second moved the offset 1200 units in
    // one frame - 1875 frames of pan - and the viewer came back to a different
    // part of the scene rather than the one they left.
    const setOffset =
      vi.fn<(value: XYOffset | ((current: XYOffset) => XYOffset)) => void>();
    let callCount = 0;

    requestAnimationFrameMock.mockImplementation((callback) => {
      callCount += 1;
      if (callCount === 1) {
        callback(30100);
      }
      return 20 + callCount;
    });

    usePannableAnimatedOffset({
      autoPanXPerSecond: 40,
      canvasRef: { current: null },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset,
    });

    const update = setOffset.mock.calls[0]?.[0] as (
      current: XYOffset
    ) => XYOffset;

    // A hundred milliseconds of pan, not thirty seconds of it.
    expect(update({ x: 0, y: 0 })).toEqual({ x: 4, y: 0 });
  });

  it('never pans backwards on a timestamp that arrives out of order', () => {
    const setOffset =
      vi.fn<(value: XYOffset | ((current: XYOffset) => XYOffset)) => void>();
    let callCount = 0;

    requestAnimationFrameMock.mockImplementation((callback) => {
      callCount += 1;
      if (callCount === 1) {
        callback(50);
      }
      return 20 + callCount;
    });

    usePannableAnimatedOffset({
      autoPanXPerSecond: 40,
      canvasRef: { current: null },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset,
    });

    const update = setOffset.mock.calls[0]?.[0] as (
      current: XYOffset
    ) => XYOffset;

    expect(update({ x: 7, y: 3 })).toEqual({ x: 7, y: 3 });
  });

  it('skips animation when disabled or already dragging', () => {
    const setOffset = vi.fn();

    useStateMock.mockReset();
    useStateMock.mockImplementationOnce(() => [true, setIsDragging]);

    usePannableAnimatedOffset({
      autoPanXPerSecond: 40,
      canvasRef: { current: null },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset,
    });

    expect(requestAnimationFrameMock).not.toHaveBeenCalled();
  });

  it('updates dragging state and offset from pointer events', () => {
    const listeners = new Map<string, EventListener>();
    const setOffset =
      vi.fn<(value: XYOffset | ((current: XYOffset) => XYOffset)) => void>();
    const canvas = {
      addEventListener: vi.fn((type: string, listener: EventListener) => {
        listeners.set(type, listener);
      }),
      removeEventListener: vi.fn(),
      setPointerCapture: setPointerCaptureMock,
      hasPointerCapture: vi.fn(() => true),
      releasePointerCapture: releasePointerCaptureMock,
    } as unknown as HTMLCanvasElement;

    usePannableAnimatedOffset({
      canvasRef: { current: canvas },
      getZoom: () => 2,
      isEnabled: true,
      offset: { x: 10, y: 20 },
      setOffset,
    });

    listeners.get('pointerdown')?.(
      new PointerEvent('pointerdown', {
        clientX: 20,
        clientY: 30,
        pointerId: 4,
      })
    );
    listeners.get('pointermove')?.(
      new PointerEvent('pointermove', {
        clientX: 28,
        clientY: 46,
        pointerId: 4,
      })
    );
    listeners.get('pointerup')?.(
      new PointerEvent('pointerup', {
        pointerId: 4,
      })
    );

    expect(setPointerCaptureMock).toHaveBeenCalledWith(4);
    expect(setIsDragging).toHaveBeenCalledWith(true);
    expect(setOffset).toHaveBeenCalledWith({ x: 6, y: 12 });
    expect(releasePointerCaptureMock).toHaveBeenCalledWith(4);
    expect(setIsDragging).toHaveBeenLastCalledWith(false);
    expect(latestIsDragging).toBe(false);
  });

  /**
   * A pan captures the pointer and runs off the canvas, so the press that
   * starts it must hand the browser's default back or it drags a text
   * selection over everything around the canvas.
   */
  it('cancels the press that starts the pan', () => {
    const listeners = new Map<string, (event: PointerEvent) => void>();
    const canvas = {
      addEventListener: (
        type: string,
        handler: (event: PointerEvent) => void
      ) => {
        listeners.set(type, handler);
      },
      removeEventListener: vi.fn(),
      setPointerCapture: setPointerCaptureMock,
      hasPointerCapture: () => true,
      releasePointerCapture: releasePointerCaptureMock,
    } as unknown as HTMLCanvasElement;

    usePannableAnimatedOffset({
      canvasRef: { current: canvas },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset: vi.fn(),
    });

    const press = new PointerEvent('pointerdown', {
      cancelable: true,
      clientX: 1,
      clientY: 2,
      pointerId: 7,
    });
    listeners.get('pointerdown')?.(press);

    expect(press.defaultPrevented).toBe(true);
  });

  it('ignores a second finger landing while a pan is in flight', () => {
    // Move and release already ask whose pointer they are. Without the same
    // question at pointerdown, a second finger re-aims the pan from its own
    // origin and the first finger's release finds nothing of its own to end.
    const listeners = new Map<string, EventListener>();
    const setOffset =
      vi.fn<(value: XYOffset | ((current: XYOffset) => XYOffset)) => void>();
    const canvas = {
      addEventListener: vi.fn((type: string, listener: EventListener) => {
        listeners.set(type, listener);
      }),
      removeEventListener: vi.fn(),
      setPointerCapture: setPointerCaptureMock,
      hasPointerCapture: vi.fn(() => true),
      releasePointerCapture: releasePointerCaptureMock,
    } as unknown as HTMLCanvasElement;

    usePannableAnimatedOffset({
      canvasRef: { current: canvas },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset,
    });

    listeners.get('pointerdown')?.(
      new PointerEvent('pointerdown', { clientX: 0, clientY: 0, pointerId: 1 })
    );
    listeners.get('pointerdown')?.(
      new PointerEvent('pointerdown', {
        clientX: 500,
        clientY: 500,
        pointerId: 2,
      })
    );

    expect(setPointerCaptureMock).toHaveBeenCalledExactlyOnceWith(1);

    listeners.get('pointerup')?.(
      new PointerEvent('pointerup', { pointerId: 2 })
    );
    expect(latestIsDragging).toBe(true);

    // The pan is still finger one's, measured from where finger one started.
    listeners.get('pointermove')?.(
      new PointerEvent('pointermove', {
        clientX: 10,
        clientY: 20,
        pointerId: 1,
      })
    );
    expect(setOffset).toHaveBeenCalledWith({ x: -10, y: -20 });

    listeners.get('pointerup')?.(
      new PointerEvent('pointerup', { pointerId: 1 })
    );
    expect(latestIsDragging).toBe(false);
  });

  it('cleans up the animation frame on effect cleanup', () => {
    const setOffset = vi.fn();

    requestAnimationFrameMock.mockReturnValue(33);

    usePannableAnimatedOffset({
      autoPanXPerSecond: 40,
      canvasRef: { current: null },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset,
    });

    effectCleanups[0]?.();

    expect(cancelAnimationFrameMock).toHaveBeenCalledWith(33);
  });
  it('clears any drag state when panning is disabled', () => {
    const setOffset = vi.fn();
    const addEventListener = vi.fn();
    const canvas = {
      addEventListener,
      removeEventListener: vi.fn(),
      setPointerCapture: setPointerCaptureMock,
      hasPointerCapture: vi.fn(() => true),
      releasePointerCapture: releasePointerCaptureMock,
    } as unknown as HTMLCanvasElement;

    usePannableAnimatedOffset({
      canvasRef: { current: canvas },
      getZoom: () => 1,
      isEnabled: false,
      offset: { x: 0, y: 0 },
      setOffset,
    });

    expect(setIsDragging).toHaveBeenCalledWith(false);
    expect(addEventListener).not.toHaveBeenCalled();
  });

  it('ignores pointer events from a pointer that is not dragging', () => {
    const listeners = new Map<string, EventListener>();
    const setOffset = vi.fn();
    const canvas = {
      addEventListener: vi.fn((type: string, listener: EventListener) => {
        listeners.set(type, listener);
      }),
      removeEventListener: vi.fn(),
      setPointerCapture: setPointerCaptureMock,
      hasPointerCapture: vi.fn(() => true),
      releasePointerCapture: releasePointerCaptureMock,
    } as unknown as HTMLCanvasElement;

    usePannableAnimatedOffset({
      canvasRef: { current: canvas },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 10, y: 20 },
      setOffset,
    });

    listeners.get('pointermove')?.(
      new PointerEvent('pointermove', { clientX: 5, clientY: 5, pointerId: 9 })
    );
    listeners.get('pointerup')?.(
      new PointerEvent('pointerup', { pointerId: 9 })
    );

    expect(setOffset).not.toHaveBeenCalled();
    expect(releasePointerCaptureMock).not.toHaveBeenCalled();

    listeners.get('pointerdown')?.(
      new PointerEvent('pointerdown', {
        clientX: 20,
        clientY: 30,
        pointerId: 4,
      })
    );
    listeners.get('pointermove')?.(
      new PointerEvent('pointermove', {
        clientX: 25,
        clientY: 35,
        pointerId: 7,
      })
    );

    expect(setOffset).not.toHaveBeenCalled();
  });

  it('removes its pointer listeners on cleanup', () => {
    const setOffset = vi.fn();
    const removeEventListener = vi.fn();
    const canvas = {
      addEventListener: vi.fn(),
      removeEventListener,
      setPointerCapture: setPointerCaptureMock,
      hasPointerCapture: vi.fn(() => true),
      releasePointerCapture: releasePointerCaptureMock,
    } as unknown as HTMLCanvasElement;

    usePannableAnimatedOffset({
      canvasRef: { current: canvas },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset,
    });

    for (const cleanup of effectCleanups) {
      cleanup?.();
    }

    expect(removeEventListener).toHaveBeenCalledTimes(5);
    expect(
      removeEventListener.mock.calls.map((call) => String(call[0]))
    ).toEqual([
      'contextmenu',
      'pointerdown',
      'pointermove',
      'pointerup',
      'pointercancel',
    ]);
  });

  it('puts the pan back where the press found it when Escape aborts the drag', () => {
    const setOffset = vi.fn();
    const listeners = new Map<string, EventListener>();
    const canvas = {
      addEventListener: vi.fn((type: string, listener: EventListener) => {
        listeners.set(type, listener);
      }),
      removeEventListener: vi.fn(),
      setPointerCapture: setPointerCaptureMock,
      hasPointerCapture: vi.fn(() => true),
      releasePointerCapture: releasePointerCaptureMock,
    } as unknown as HTMLCanvasElement;

    // The refs have to survive the second call: the drag this aborts was
    // opened by the first one, and a fresh ref per render would lose it.
    const refs = new Map<number, { current: unknown }>();
    let refIndex = 0;
    useRefMock.mockImplementation((value: unknown) => {
      const at = refIndex;
      refIndex += 1;
      if (!refs.has(at)) refs.set(at, { current: value });
      return refs.get(at)!;
    });

    let dragging = false;
    useStateMock.mockReset();
    useStateMock.mockImplementation(() => [dragging, setIsDragging]);

    const options = {
      canvasRef: { current: canvas },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 12, y: 34 },
      setOffset,
    };

    refIndex = 0;
    usePannableAnimatedOffset(options);

    listeners.get('pointerdown')?.(
      new PointerEvent('pointerdown', {
        clientX: 0,
        clientY: 0,
        pointerId: 1,
      })
    );
    listeners.get('pointermove')?.(
      new PointerEvent('pointermove', {
        clientX: 40,
        clientY: 20,
        pointerId: 1,
      })
    );
    expect(setOffset).toHaveBeenLastCalledWith({ x: -28, y: 14 });

    // The gesture is live now, so the abort listener goes on for this render.
    dragging = true;
    refIndex = 0;
    usePannableAnimatedOffset(options);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(setOffset).toHaveBeenLastCalledWith({ x: 12, y: 34 });
    expect(releasePointerCaptureMock).toHaveBeenCalledWith(1);
    expect(setIsDragging).toHaveBeenLastCalledWith(false);
  });
  /**
   * A pan is press-and-hold, so the platform offers its own menu part-way
   * through one. The menu takes the pointer, and the release that would have
   * ended the pan goes to the menu instead.
   */
  it('cancels the context menu on the canvas it pans, and unbinds it', () => {
    const listeners = new Map<string, EventListener>();
    const canvas = {
      addEventListener: vi.fn((type: string, listener: EventListener) => {
        listeners.set(type, listener);
      }),
      removeEventListener: vi.fn(),
      setPointerCapture: vi.fn(),
      hasPointerCapture: vi.fn(() => false),
      releasePointerCapture: vi.fn(),
    } as unknown as HTMLCanvasElement;

    usePannableAnimatedOffset({
      canvasRef: { current: canvas },
      getZoom: () => 1,
      isEnabled: true,
      offset: { x: 0, y: 0 },
      setOffset: vi.fn(),
    });

    const menu = new MouseEvent('contextmenu', { cancelable: true });
    listeners.get('contextmenu')?.(menu);

    expect(listeners.has('contextmenu')).toBe(true);
    expect(menu.defaultPrevented).toBe(true);
  });
});
