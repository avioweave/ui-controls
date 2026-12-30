import { act, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnimatedValue } from './animated-value.tsx';
import { stubProperty } from '../../testing/stub-property.ts';

/**
 * The copy the eye reads. The announcer beside it holds the same number for
 * the ear, so a bare text query now finds two nodes and neither of them is
 * wrong - the visible one is the one these assertions are about.
 */
const shown = (text: string) =>
  screen.getByText(text, { selector: '[aria-hidden="true"]' });

describe('AnimatedValue', () => {
  it('renders the initial value', () => {
    render(<AnimatedValue value={42} />);
    expect(shown('42')).toBeInTheDocument();
  });

  it('applies the class name and CSS class', () => {
    const { container } = render(
      <AnimatedValue value={100} className="gold" />
    );
    const el = container.querySelector('span');
    expect(el).toHaveClass('kglab-animated-value', 'gold');
  });

  it('uses a custom format function', () => {
    render(
      <AnimatedValue value={0.756} format={(v) => `${(v * 100).toFixed(0)}%`} />
    );
    expect(shown('76%')).toBeInTheDocument();
  });

  it('announces the target once and hides the tween', () => {
    const markup = renderToStaticMarkup(<AnimatedValue value={5} />);

    expect(markup).toContain('aria-live="polite"');
    expect(markup).toContain('aria-atomic="true"');
    expect(markup).toContain('aria-hidden="true"');
  });

  it('renders the packaged class in static markup', () => {
    const markup = renderToStaticMarkup(<AnimatedValue value={10} />);
    expect(markup).toContain('kglab-animated-value');
  });
});

describe('AnimatedValue animation', () => {
  let rafCallbacks: ((time: number) => void)[];
  let rafId: number;
  let rafSpy: ReturnType<typeof vi.spyOn>;
  let cancelSpy: ReturnType<typeof vi.spyOn>;

  let reduceHandlers: ((event: MediaQueryListEvent) => void)[];
  let prefersReduced: boolean;

  beforeEach(() => {
    rafCallbacks = [];
    rafId = 0;
    rafSpy = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb) => {
        rafCallbacks.push(cb);
        return ++rafId;
      });
    cancelSpy = vi
      .spyOn(window, 'cancelAnimationFrame')
      .mockImplementation(vi.fn());
    reduceHandlers = [];
    prefersReduced = false;
    stubProperty(
      window,
      'matchMedia',
      vi.fn(
        (query: string) =>
          ({
            get matches() {
              return prefersReduced;
            },
            media: query,
            addEventListener: (
              _: string,
              handler: (event: MediaQueryListEvent) => void
            ) => reduceHandlers.push(handler),
            removeEventListener: () => undefined,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList
      )
    );
  });

  /** Flip the OS preference the way a real `MediaQueryList` announces it. */
  const setPrefersReduced = (value: boolean) => {
    prefersReduced = value;
    act(() => {
      for (const handler of reduceHandlers) {
        handler({ matches: value } as MediaQueryListEvent);
      }
    });
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const flushRaf = (time: number) => {
    const cbs = rafCallbacks.splice(0);
    for (const cb of cbs) {
      act(() => cb(time));
    }
  };

  it('animates from old value to new value over time', () => {
    const { container, rerender } = render(
      <AnimatedValue value={0} duration={100} />
    );
    expect(shown('0')).toBeInTheDocument();

    rerender(<AnimatedValue value={100} duration={100} />);

    flushRaf(1000);
    flushRaf(1050);

    const el = container.querySelector('[aria-hidden="true"]');
    const midVal = parseInt(el?.textContent ?? '0', 10);
    expect(midVal).toBeGreaterThan(0);
    expect(midVal).toBeLessThan(100);

    flushRaf(1100);
    expect(shown('100')).toBeInTheDocument();
  });

  it('announces the target, not the frames on the way to it', () => {
    const { container, rerender } = render(
      <AnimatedValue value={0} duration={400} />
    );

    rerender(<AnimatedValue value={1000} duration={400} />);

    flushRaf(0);
    flushRaf(200);

    const visible = container.querySelector('[aria-hidden="true"]');
    const announced = container.querySelector('.kglab-announce');

    // Mid-tween: the eye is on an intermediate number and the ear is not.
    expect(visible?.textContent).not.toBe('1,000');
    expect(announced).toHaveTextContent('1,000');
  });

  it('cancels the previous animation when the target changes mid-flight', () => {
    const { rerender } = render(<AnimatedValue value={0} duration={200} />);

    rerender(<AnimatedValue value={100} duration={200} />);
    flushRaf(0);
    flushRaf(50);

    rerender(<AnimatedValue value={50} duration={200} />);
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('skips animation when duration is 0', () => {
    const { rerender } = render(<AnimatedValue value={0} duration={0} />);
    rerender(<AnimatedValue value={100} duration={0} />);

    expect(shown('100')).toBeInTheDocument();
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it('skips animation when prefers-reduced-motion is active', () => {
    prefersReduced = true;

    const { rerender } = render(<AnimatedValue value={0} duration={400} />);
    rerender(<AnimatedValue value={100} duration={400} />);

    expect(shown('100')).toBeInTheDocument();
    expect(rafSpy).not.toHaveBeenCalled();
  });

  // The preference is read through `usePrefersReducedMotion`, which holds the
  // live `MediaQueryList`. Sampling `.matches` once inside the effect looked
  // identical at mount and could not hear this.
  it('abandons a count already running when the preference turns on', () => {
    const { rerender } = render(<AnimatedValue value={0} duration={400} />);
    rerender(<AnimatedValue value={100} duration={400} />);
    flushRaf(0);
    flushRaf(100);
    expect(
      screen.queryByText('100', { selector: '[aria-hidden="true"]' })
    ).toBeNull();

    setPrefersReduced(true);

    expect(shown('100')).toBeInTheDocument();
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('animates again once the preference turns back off', () => {
    prefersReduced = true;
    const { rerender } = render(<AnimatedValue value={0} duration={400} />);
    rerender(<AnimatedValue value={100} duration={400} />);
    expect(rafSpy).not.toHaveBeenCalled();

    setPrefersReduced(false);
    rerender(<AnimatedValue value={250} duration={400} />);

    expect(rafSpy).toHaveBeenCalled();
  });
});
