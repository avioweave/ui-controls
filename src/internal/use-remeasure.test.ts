import { act, cleanup, render } from '@testing-library/react';
import { createElement, useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useRemeasure } from './use-remeasure.ts';

describe('useRemeasure', () => {
  const originalResizeObserver = globalThis.ResizeObserver;
  const originalRequest = window.requestAnimationFrame.bind(window);
  const originalCancel = window.cancelAnimationFrame.bind(window);
  let observed: Element[] = [];
  let fireObserver: (() => void) | null = null;
  let disconnects = 0;

  afterEach(() => {
    cleanup();
    observed = [];
    fireObserver = null;
    disconnects = 0;
    globalThis.ResizeObserver = originalResizeObserver;
    window.requestAnimationFrame = originalRequest;
    window.cancelAnimationFrame = originalCancel;
  });

  function stubImmediateFrames() {
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    };
    window.cancelAnimationFrame = vi.fn();
  }

  function stubObserver() {
    class MockResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        fireObserver = () => callback([], this);
      }
      observe = (element: Element) => {
        observed.push(element);
      };
      unobserve = () => undefined;
      disconnect = () => {
        disconnects += 1;
      };
    }
    globalThis.ResizeObserver = MockResizeObserver;
  }

  function Harness(props: { measure: () => void; enabled?: boolean }) {
    const ref = useRef<HTMLDivElement>(null);
    useRemeasure(props.measure, props.enabled ?? true, ref);
    return createElement('div', { ref, 'data-testid': 'box' });
  }

  it('re-measures when the window resizes', () => {
    stubImmediateFrames();
    stubObserver();
    const measure = vi.fn();
    render(createElement(Harness, { measure: measure }));
    measure.mockClear();

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(measure).toHaveBeenCalledTimes(1);
  });

  it('re-measures on a scroll that never reaches the window', () => {
    // A scroll does not bubble, so only the capture phase sees an ancestor
    // scrolling an anchor out from under a measurement.
    stubImmediateFrames();
    stubObserver();
    const measure = vi.fn();
    const { getByTestId } = render(
      createElement(Harness, { measure: measure })
    );
    measure.mockClear();

    act(() => {
      getByTestId('box').dispatchEvent(new Event('scroll', { bubbles: false }));
    });

    expect(measure).toHaveBeenCalledTimes(1);
  });

  it('observes the target element', () => {
    stubImmediateFrames();
    stubObserver();
    const measure = vi.fn();
    const { getByTestId } = render(
      createElement(Harness, { measure: measure })
    );

    expect(observed).toEqual([getByTestId('box')]);

    measure.mockClear();
    act(() => {
      fireObserver?.();
    });

    expect(measure).toHaveBeenCalledTimes(1);
  });

  it('coalesces a burst into one frame', () => {
    const frames: FrameRequestCallback[] = [];
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      frames.push(callback);
      return frames.length;
    };
    window.cancelAnimationFrame = vi.fn();
    stubObserver();
    const measure = vi.fn();
    render(createElement(Harness, { measure: measure }));

    act(() => {
      window.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new Event('resize'));
    });

    expect(frames).toHaveLength(1);

    act(() => {
      frames[0]?.(0);
    });

    expect(measure).toHaveBeenCalledTimes(1);
  });

  it('calls the latest measure without re-subscribing', () => {
    // The callback is held in a ref: a caller writing it inline must not make
    // every render of its host tear the subscription down and build it again.
    stubImmediateFrames();
    stubObserver();
    const first = vi.fn();
    const second = vi.fn();
    const view = render(createElement(Harness, { measure: first }));

    view.rerender(createElement(Harness, { measure: second }));
    expect(disconnects).toBe(0);

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('subscribes to nothing while disabled', () => {
    stubImmediateFrames();
    stubObserver();
    const measure = vi.fn();
    render(createElement(Harness, { measure: measure, enabled: false }));

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(measure).not.toHaveBeenCalled();
    expect(observed).toEqual([]);
  });

  it('drops every subscription on unmount', () => {
    stubImmediateFrames();
    stubObserver();
    const measure = vi.fn();
    const view = render(createElement(Harness, { measure: measure }));

    view.unmount();
    expect(disconnects).toBe(1);

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(measure).not.toHaveBeenCalled();
  });

  it('works where ResizeObserver is missing', () => {
    stubImmediateFrames();
    // @ts-expect-error - the environments that lack it do not declare it either.
    delete globalThis.ResizeObserver;
    const measure = vi.fn();

    expect(() =>
      render(createElement(Harness, { measure: measure }))
    ).not.toThrow();

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(measure).toHaveBeenCalledTimes(1);
  });

  it('cancels a frame that is still pending at unmount', () => {
    const frames: FrameRequestCallback[] = [];
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      frames.push(callback);
      return 7;
    };
    const cancel = vi.fn();
    window.cancelAnimationFrame = cancel;
    stubObserver();
    const view = render(createElement(Harness, { measure: vi.fn() }));

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    view.unmount();

    expect(cancel).toHaveBeenCalledWith(7);
  });
  it('subscribes to the viewport with no element to observe', () => {
    // `target` is optional: a placement decided against `window.innerHeight`
    // is a measurement of the viewport, which no element observer can watch.
    stubImmediateFrames();
    stubObserver();
    const measure = vi.fn();

    function ViewportOnly() {
      useRemeasure(measure, true);
      return createElement('div');
    }

    render(createElement(ViewportOnly));
    expect(observed).toEqual([]);

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(measure).toHaveBeenCalledTimes(1);
  });
});
