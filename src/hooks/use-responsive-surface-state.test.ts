import { act, cleanup, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useResponsiveSurfaceState } from './use-responsive-surface-state.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('useResponsiveSurfaceState', () => {
  const OriginalResizeObserver = globalThis.ResizeObserver;
  const originalRequestAnimationFrame =
    window.requestAnimationFrame.bind(window);
  const originalCancelAnimationFrame = window.cancelAnimationFrame.bind(window);

  afterEach(() => {
    cleanup();
    globalThis.ResizeObserver = OriginalResizeObserver;
    window.requestAnimationFrame = originalRequestAnimationFrame;
    window.cancelAnimationFrame = originalCancelAnimationFrame;
  });

  it('reports width and surface enabled state', () => {
    class MockResizeObserver {
      constructor(_callback: ResizeObserverCallback) {
        void _callback;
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
      const { frameRef, frameWidth, isSurfaceEnabled } =
        useResponsiveSurfaceState<HTMLDivElement>(320, true);

      return createElement(
        'div',
        undefined,
        createElement(
          'output',
          undefined,
          isSurfaceEnabled ? 'enabled' : 'disabled'
        ),
        createElement('output', undefined, String(frameWidth)),
        createElement('div', {
          ref: (node: HTMLDivElement | null) => {
            if (node) {
              Object.defineProperty(node, 'clientWidth', {
                configurable: true,
                value: 512,
              });
            }
            frameRef.current = node;
          },
        })
      );
    }

    render(createElement(Harness));
    expect(screen.getByText('enabled')).toBeInTheDocument();
    expect(screen.getByText('512')).toBeInTheDocument();
  });

  it('disables the surface when the document is hidden and suspension is enabled', () => {
    class MockResizeObserver {
      constructor(_callback: ResizeObserverCallback) {
        void _callback;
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
      const { isSurfaceEnabled } = useResponsiveSurfaceState<HTMLDivElement>(
        320,
        true,
        true
      );

      return createElement(
        'output',
        undefined,
        isSurfaceEnabled ? 'enabled' : 'disabled'
      );
    }

    render(createElement(Harness));
    expect(screen.getByText('enabled')).toBeInTheDocument();

    stubProperty(document, 'visibilityState', 'hidden');

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(screen.getByText('disabled')).toBeInTheDocument();
  });
});
