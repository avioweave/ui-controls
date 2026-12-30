import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SPOTLIGHT_DURATION_MS, Spotlight } from './spotlight.tsx';

const findRoot = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.kglab-spotlight');

describe('Spotlight', () => {
  // Restore real timers even when an assertion throws, so a failure
  // cannot cascade into every later test in this file.
  afterEach(() => {
    vi.useRealTimers();
  });

  it('centres the cue on the given coordinates', () => {
    const { container } = render(<Spotlight x={120} y={64} size={40} />);

    expect(findRoot(container)).toHaveStyle({
      '--kglab-spotlight-x': '120px',
      '--kglab-spotlight-y': '64px',
      '--kglab-spotlight-width': '40px',
      '--kglab-spotlight-height': '40px',
    });
  });

  it('passes string lengths through so a caller can use any CSS unit', () => {
    const { container } = render(
      <Spotlight x="50%" y="4rem" size="calc(2rem + 4px)" />
    );

    expect(findRoot(container)).toHaveStyle({
      '--kglab-spotlight-x': '50%',
      '--kglab-spotlight-y': '4rem',
      '--kglab-spotlight-width': 'calc(2rem + 4px)',
    });
  });

  it('takes a separate height for an item that is not square', () => {
    const { container } = render(
      <Spotlight x={0} y={0} size={80} height={24} shape="square" />
    );

    expect(findRoot(container)).toHaveStyle({
      '--kglab-spotlight-width': '80px',
      '--kglab-spotlight-height': '24px',
      '--kglab-spotlight-radius': '0.35rem',
    });
  });

  it('rounds the cue fully for the default circle shape', () => {
    const { container } = render(<Spotlight x={0} y={0} size={80} />);

    expect(findRoot(container)).toHaveStyle({
      '--kglab-spotlight-radius': '50%',
    });
    expect(findRoot(container)).toHaveAttribute(
      'data-kglab-spotlight',
      'circle'
    );
  });

  it('never captures the pointer, so the target underneath stays clickable', () => {
    const { container } = render(<Spotlight x={0} y={0} size={10} />);

    // jsdom does no hit testing, so the guarantee is asserted where it is
    // made: an inline rule a missing or overridden stylesheet cannot drop.
    expect(findRoot(container)).toHaveStyle({ pointerEvents: 'none' });
  });

  it('is hidden from assistive technology by default', () => {
    const { container } = render(<Spotlight x={0} y={0} size={10} />);

    expect(findRoot(container)).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('announces a label politely when one is given', () => {
    render(<Spotlight x={0} y={0} size={10} label="Warped to row 3" />);

    expect(screen.getByRole('status')).toHaveTextContent('Warped to row 3');
  });

  it('dims the surroundings by default and drops the mask when told not to', () => {
    const { container: dimmed } = render(<Spotlight x={0} y={0} size={10} />);
    expect(dimmed.querySelector('.kglab-spotlight-mask')).toBeInTheDocument();

    const { container: plain } = render(
      <Spotlight x={0} y={0} size={10} dim={false} />
    );
    expect(
      plain.querySelector('.kglab-spotlight-mask')
    ).not.toBeInTheDocument();
  });

  it('clears a brief cue after its duration and reports it once', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();

    const { container } = render(
      <Spotlight x={0} y={0} size={10} onDone={onDone} />
    );
    expect(findRoot(container)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(SPOTLIGHT_DURATION_MS);
    });

    expect(findRoot(container)).not.toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('honours a custom brief duration', () => {
    vi.useFakeTimers();

    const { container } = render(
      <Spotlight x={0} y={0} size={10} durationMs={400} />
    );

    act(() => {
      vi.advanceTimersByTime(399);
    });
    expect(findRoot(container)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(findRoot(container)).not.toBeInTheDocument();
  });

  it('keeps a persistent cue up and never reports it as done', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();

    const { container } = render(
      <Spotlight x={0} y={0} size={10} mode="persistent" onDone={onDone} />
    );

    act(() => {
      vi.advanceTimersByTime(SPOTLIGHT_DURATION_MS * 10);
    });

    expect(findRoot(container)).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });

  it('treats a non-positive duration as no auto-clear', () => {
    vi.useFakeTimers();

    const { container } = render(
      <Spotlight x={0} y={0} size={10} durationMs={0} />
    );

    act(() => {
      vi.advanceTimersByTime(SPOTLIGHT_DURATION_MS * 10);
    });

    expect(findRoot(container)).toBeInTheDocument();
  });

  it('replays a cleared cue when the coordinates move', () => {
    vi.useFakeTimers();

    const { container, rerender } = render(<Spotlight x={0} y={0} size={10} />);
    act(() => {
      vi.advanceTimersByTime(SPOTLIGHT_DURATION_MS);
    });
    expect(findRoot(container)).not.toBeInTheDocument();

    rerender(<Spotlight x={90} y={0} size={10} />);

    expect(findRoot(container)).toHaveStyle({ '--kglab-spotlight-x': '90px' });
  });

  it('replays a cue that lands where the last one did, given a trigger key', () => {
    vi.useFakeTimers();

    const { container, rerender } = render(
      <Spotlight x={5} y={5} size={10} triggerKey={1} />
    );
    act(() => {
      vi.advanceTimersByTime(SPOTLIGHT_DURATION_MS);
    });
    expect(findRoot(container)).not.toBeInTheDocument();

    rerender(<Spotlight x={5} y={5} size={10} triggerKey={2} />);

    expect(findRoot(container)).toBeInTheDocument();
  });

  it('restores a cleared cue when the mode turns persistent', () => {
    vi.useFakeTimers();

    const { container, rerender } = render(<Spotlight x={5} y={5} size={10} />);
    act(() => {
      vi.advanceTimersByTime(SPOTLIGHT_DURATION_MS);
    });
    expect(findRoot(container)).not.toBeInTheDocument();

    rerender(<Spotlight x={5} y={5} size={10} mode="persistent" />);

    expect(findRoot(container)).toBeInTheDocument();
  });

  it('reads the latest onDone without restarting the cue', () => {
    vi.useFakeTimers();
    const stale = vi.fn();
    const fresh = vi.fn();

    const { rerender } = render(
      <Spotlight x={0} y={0} size={10} onDone={stale} />
    );
    act(() => {
      vi.advanceTimersByTime(SPOTLIGHT_DURATION_MS / 2);
    });

    rerender(<Spotlight x={0} y={0} size={10} onDone={fresh} />);
    act(() => {
      vi.advanceTimersByTime(SPOTLIGHT_DURATION_MS / 2);
    });

    expect(stale).not.toHaveBeenCalled();
    expect(fresh).toHaveBeenCalledTimes(1);
  });

  it('does not report a brief cue that was unmounted first', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();

    const { unmount } = render(
      <Spotlight x={0} y={0} size={10} onDone={onDone} />
    );
    unmount();

    act(() => {
      vi.advanceTimersByTime(SPOTLIGHT_DURATION_MS);
    });

    expect(onDone).not.toHaveBeenCalled();
  });

  it('accepts an extra class name', () => {
    const { container } = render(
      <Spotlight x={0} y={0} size={10} className="quest-cue" />
    );

    expect(findRoot(container)).toHaveClass('quest-cue');
    expect(findRoot(container)).toHaveClass('kglab-spotlight-brief');
  });
});
