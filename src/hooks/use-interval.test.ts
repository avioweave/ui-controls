import { renderHook, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { useInterval } from './use-interval.ts';

describe('useInterval', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls the callback at the specified interval', async () => {
    const callback = vi.fn();

    renderHook(() => useInterval(callback, 100));

    expect(callback).not.toHaveBeenCalled();

    await act(() => vi.advanceTimersByTime(100));
    expect(callback).toHaveBeenCalledTimes(1);

    await act(() => vi.advanceTimersByTime(100));
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it('does not call the callback when delay is null', async () => {
    const callback = vi.fn();

    renderHook(() => useInterval(callback, null));

    await act(() => vi.advanceTimersByTime(1000));
    expect(callback).not.toHaveBeenCalled();
  });

  it('stops when delay changes to null', async () => {
    const callback = vi.fn();

    const initial: { delay: number | null } = { delay: 100 };
    const { rerender } = renderHook(
      ({ delay }) => useInterval(callback, delay),
      { initialProps: initial }
    );

    await act(() => vi.advanceTimersByTime(250));
    expect(callback).toHaveBeenCalledTimes(2);

    rerender({ delay: null });

    await act(() => vi.advanceTimersByTime(500));
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it('uses the latest callback without restarting the interval', async () => {
    const first = vi.fn();
    const second = vi.fn();

    const { rerender } = renderHook(({ cb }) => useInterval(cb, 100), {
      initialProps: { cb: first },
    });

    await act(() => vi.advanceTimersByTime(100));
    expect(first).toHaveBeenCalledTimes(1);

    rerender({ cb: second });

    await act(() => vi.advanceTimersByTime(100));
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });
});
