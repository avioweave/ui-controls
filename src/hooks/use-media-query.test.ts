import { renderHook, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import {
  useMediaQuery,
  usePrefersReducedMotion,
  usePrefersDarkMode,
} from './use-media-query.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('useMediaQuery', () => {
  let listeners: Map<string, (event: MediaQueryListEvent) => void>;
  let queryState: Map<string, boolean>;

  function mockMatchMedia() {
    queryState = new Map();
    listeners = new Map();

    stubProperty(
      window,
      'matchMedia',
      vi.fn((query: string) => {
        const matches = queryState.get(query) ?? false;
        return {
          matches,
          media: query,
          addEventListener: (
            _: string,
            handler: (event: MediaQueryListEvent) => void
          ) => {
            listeners.set(query, handler);
          },
          removeEventListener: () => {
            listeners.delete(query);
          },
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        } as unknown as MediaQueryList;
      })
    );
  }

  beforeEach(() => {
    mockMatchMedia();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns false when the query does not match', () => {
    queryState.set('(min-width: 768px)', false);
    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(false);
  });

  it('returns true when the query matches', () => {
    queryState.set('(min-width: 768px)', true);
    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(true);
  });

  it('updates when the media query changes', () => {
    queryState.set('(min-width: 768px)', false);
    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(false);

    act(() => {
      const handler = listeners.get('(min-width: 768px)');
      handler?.({ matches: true } as MediaQueryListEvent);
    });

    expect(result.current).toBe(true);
  });
});

describe('usePrefersReducedMotion', () => {
  beforeEach(() => {
    stubProperty(
      window,
      'matchMedia',
      vi.fn(() => ({
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the reduced-motion media query result', () => {
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(true);
  });
});

describe('usePrefersDarkMode', () => {
  beforeEach(() => {
    stubProperty(
      window,
      'matchMedia',
      vi.fn(() => ({
        matches: false,
        media: '(prefers-color-scheme: dark)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the dark mode media query result', () => {
    const { result } = renderHook(() => usePrefersDarkMode());
    expect(result.current).toBe(false);
  });
});
