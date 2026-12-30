import { act, cleanup, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useMeasuredWidth } from './use-measured-width.ts';

describe('useMeasuredWidth', () => {
  const OriginalResizeObserver = globalThis.ResizeObserver;
  const originalRequestAnimationFrame =
    window.requestAnimationFrame.bind(window);
  const originalCancelAnimationFrame = window.cancelAnimationFrame.bind(window);
  let resizeCallback: (() => void) | null = null;

  afterEach(() => {
    cleanup();
    resizeCallback = null;
    globalThis.ResizeObserver = OriginalResizeObserver;
    window.requestAnimationFrame = originalRequestAnimationFrame;
    window.cancelAnimationFrame = originalCancelAnimationFrame;
  });

  it('measures width and respects the minimum width', () => {
    class MockResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        resizeCallback = () => callback([], this);
      }
      observe = () => undefined;
      unobserve = () => undefined;
      disconnect = () => undefined;
    }

    globalThis.ResizeObserver = MockResizeObserver;
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    };
    window.cancelAnimationFrame = vi.fn();

    function Harness() {
      const [frameRef, width] = useMeasuredWidth<HTMLDivElement>(320);

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, String(width)),
        createElement('div', {
          ref: (node: HTMLDivElement | null) => {
            if (node) {
              Object.defineProperty(node, 'clientWidth', {
                configurable: true,
                value: 480,
              });
            }
            frameRef.current = node;
          },
        })
      );
    }

    render(createElement(Harness));
    expect(screen.getByText('480')).toBeInTheDocument();

    act(() => {
      resizeCallback?.();
    });

    expect(screen.getByText('480')).toBeInTheDocument();
  });
  it('skips measuring while disabled', () => {
    const observe = vi.fn();

    class MockResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        resizeCallback = () => callback([], this);
      }
      observe = observe;
      unobserve = () => undefined;
      disconnect = () => undefined;
    }

    const requestAnimationFrame = vi.fn(() => 1);
    globalThis.ResizeObserver = MockResizeObserver;
    window.requestAnimationFrame = requestAnimationFrame;
    window.cancelAnimationFrame = vi.fn();

    function Harness() {
      const [frameRef, width] = useMeasuredWidth<HTMLDivElement>(320, false);

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, String(width)),
        createElement('div', { ref: frameRef })
      );
    }

    render(createElement(Harness));

    expect(screen.getByText('320')).toBeInTheDocument();
    expect(observe).not.toHaveBeenCalled();
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it('keeps the current width when a resize reports the same size', () => {
    class MockResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        resizeCallback = () => callback([], this);
      }
      observe = () => undefined;
      unobserve = () => undefined;
      disconnect = () => undefined;
    }

    globalThis.ResizeObserver = MockResizeObserver;
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    };
    window.cancelAnimationFrame = vi.fn();

    let renderCount = 0;

    function Harness() {
      const [frameRef, width] = useMeasuredWidth<HTMLDivElement>(100);
      renderCount += 1;

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, String(width)),
        createElement('div', {
          ref: (node: HTMLDivElement | null) => {
            if (node) {
              Object.defineProperty(node, 'clientWidth', {
                configurable: true,
                value: 250,
              });
            }
            frameRef.current = node;
          },
        })
      );
    }

    render(createElement(Harness));
    expect(screen.getByText('250')).toBeInTheDocument();

    const rendersAfterFirstMeasure = renderCount;

    act(() => {
      resizeCallback?.();
    });

    expect(screen.getByText('250')).toBeInTheDocument();
    expect(renderCount).toBe(rendersAfterFirstMeasure);
  });
});
