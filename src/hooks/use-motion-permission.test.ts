import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useMotionPermission } from './use-motion-permission.ts';

describe('useMotionPermission', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns granted when requestPermission is not needed', () => {
    const { result } = renderHook(() => useMotionPermission());
    expect(result.current.state).toBe('granted');
  });

  it('returns prompt when requestPermission exists', () => {
    const orig = DeviceMotionEvent;
    const mock = Object.assign(
      function mock() {
        /* stub */
      },
      orig,
      { requestPermission: vi.fn() }
    );
    Object.defineProperty(window, 'DeviceMotionEvent', {
      value: mock,
      configurable: true,
    });

    const { result } = renderHook(() => useMotionPermission());
    expect(result.current.state).toBe('prompt');

    Object.defineProperty(window, 'DeviceMotionEvent', {
      value: orig,
      configurable: true,
    });
  });

  it('request resolves to granted', async () => {
    const orig = DeviceMotionEvent;
    const mock = Object.assign(
      function mock() {
        /* stub */
      },
      orig,
      { requestPermission: vi.fn().mockResolvedValue('granted') }
    );
    Object.defineProperty(window, 'DeviceMotionEvent', {
      value: mock,
      configurable: true,
    });

    const { result } = renderHook(() => useMotionPermission());

    await act(async () => {
      const outcome = await result.current.request();
      expect(outcome).toBe('granted');
    });

    expect(result.current.state).toBe('granted');

    Object.defineProperty(window, 'DeviceMotionEvent', {
      value: orig,
      configurable: true,
    });
  });

  it('request resolves to denied on error', async () => {
    const orig = DeviceMotionEvent;
    const mock = Object.assign(
      function mock() {
        /* stub */
      },
      orig,
      { requestPermission: vi.fn().mockRejectedValue(new Error('denied')) }
    );
    Object.defineProperty(window, 'DeviceMotionEvent', {
      value: mock,
      configurable: true,
    });

    const { result } = renderHook(() => useMotionPermission());

    await act(async () => {
      const outcome = await result.current.request();
      expect(outcome).toBe('denied');
    });

    expect(result.current.state).toBe('denied');

    Object.defineProperty(window, 'DeviceMotionEvent', {
      value: orig,
      configurable: true,
    });
  });

  it('request returns granted when no requestPermission needed', async () => {
    const { result } = renderHook(() => useMotionPermission());

    await act(async () => {
      const outcome = await result.current.request();
      expect(outcome).toBe('granted');
    });
  });
});
