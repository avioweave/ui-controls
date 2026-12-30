import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  useLocalStorageState,
  useLocalStorageStateWithTransform,
} from './use-local-storage.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('useLocalStorageState', () => {
  const originalLocalStorage = window.localStorage;
  const storageState = new Map<string, string>();

  function createMemoryStorage(): Storage {
    return {
      get length() {
        return storageState.size;
      },
      clear() {
        storageState.clear();
      },
      getItem(key: string) {
        return storageState.get(key) ?? null;
      },
      key(index: number) {
        return [...storageState.keys()][index] ?? null;
      },
      removeItem(key: string) {
        storageState.delete(key);
      },
      setItem(key: string, value: string) {
        storageState.set(key, value);
      },
    };
  }

  afterEach(() => {
    cleanup();
    storageState.clear();
    stubProperty(window, 'localStorage', originalLocalStorage);
  });

  it('reads an initial value from local storage and writes updates back', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem('demo:key', JSON.stringify('stored'));

    function Harness() {
      const [value, setValue] = useLocalStorageState('demo:key', 'initial');

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, value),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => setValue('next'),
          },
          'Update'
        )
      );
    }

    render(createElement(Harness));

    expect(screen.getByText('stored')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByText('next')).toBeInTheDocument();
    expect(window.localStorage.getItem('demo:key')).toBe(
      JSON.stringify('next')
    );
  });

  it('normalizes values and reacts to storage events', () => {
    const memoryStorage = createMemoryStorage();
    stubProperty(window, 'localStorage', memoryStorage);

    function Harness() {
      const [value] = useLocalStorageStateWithTransform(
        'demo:number',
        0,
        (input) => Math.max(0, Math.trunc(input))
      );
      return createElement('output', undefined, String(value));
    }

    render(createElement(Harness));

    expect(screen.getByText('0')).toBeInTheDocument();

    act(() => {
      const event = new Event('storage') as StorageEvent;
      Object.defineProperties(event, {
        key: { configurable: true, value: 'demo:number' },
        newValue: { configurable: true, value: JSON.stringify(8.9) },
        storageArea: { configurable: true, value: memoryStorage },
      });
      window.dispatchEvent(event);
    });

    expect(screen.getByText('8')).toBeInTheDocument();
  });

  it('stays responsive when local storage writes throw', () => {
    const memoryStorage = createMemoryStorage();
    stubProperty(window, 'localStorage', {
      clear: memoryStorage.clear.bind(memoryStorage),
      getItem: vi.fn<(key: string) => string | null>().mockReturnValue(null),
      key: memoryStorage.key.bind(memoryStorage),
      get length() {
        return memoryStorage.length;
      },
      removeItem: memoryStorage.removeItem.bind(memoryStorage),
      setItem: vi
        .fn<(key: string, value: string) => void>()
        .mockImplementation(() => {
          throw new Error('blocked');
        }),
    });

    function Harness() {
      const [value, setValue] = useLocalStorageState('blocked:key', 'initial');

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, value),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => setValue('next'),
          },
          'Update'
        )
      );
    }

    render(createElement(Harness));

    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByText('next')).toBeInTheDocument();
  });
});

describe('useLocalStorageState key and event handling', () => {
  const originalLocalStorage = window.localStorage;
  const storageState = new Map<string, string>();

  function createMemoryStorage(): Storage {
    return {
      get length() {
        return storageState.size;
      },
      clear() {
        storageState.clear();
      },
      getItem(key: string) {
        return storageState.get(key) ?? null;
      },
      key(index: number) {
        return [...storageState.keys()][index] ?? null;
      },
      removeItem(key: string) {
        storageState.delete(key);
      },
      setItem(key: string, value: string) {
        storageState.set(key, value);
      },
    };
  }

  function useMemoryStorage() {
    const memoryStorage = createMemoryStorage();
    stubProperty(window, 'localStorage', memoryStorage);

    return memoryStorage;
  }

  function dispatchStorageEvent(init: {
    key: string | null;
    newValue: string | null;
    storageArea: Storage;
  }) {
    act(() => {
      const event = new Event('storage') as StorageEvent;
      Object.defineProperties(event, {
        key: { configurable: true, value: init.key },
        newValue: { configurable: true, value: init.newValue },
        storageArea: { configurable: true, value: init.storageArea },
      });
      window.dispatchEvent(event);
    });
  }

  afterEach(() => {
    cleanup();
    storageState.clear();
    stubProperty(window, 'localStorage', originalLocalStorage);
  });

  it('re-reads storage when the key changes', () => {
    useMemoryStorage();
    window.localStorage.setItem('a:key', JSON.stringify('alpha'));
    window.localStorage.setItem('b:key', JSON.stringify('beta'));
    window.localStorage.setItem('c:key', JSON.stringify('beta'));

    const { result, rerender } = renderHook(
      (key: string) => useLocalStorageState(key, 'initial'),
      { initialProps: 'a:key' }
    );

    expect(result.current[0]).toBe('alpha');

    rerender('b:key');

    expect(result.current[0]).toBe('beta');

    rerender('c:key');

    expect(result.current[0]).toBe('beta');
  });

  it('accepts updater functions and skips redundant writes', () => {
    const memoryStorage = useMemoryStorage();
    const setItem = vi.spyOn(memoryStorage, 'setItem');

    const { result } = renderHook(() => useLocalStorageState('n:key', 1));

    act(() => {
      result.current[1]((current) => current + 1);
    });

    expect(result.current[0]).toBe(2);
    expect(setItem).toHaveBeenCalledTimes(1);

    act(() => {
      result.current[1](2);
    });

    expect(result.current[0]).toBe(2);
    expect(setItem).toHaveBeenCalledTimes(1);
  });

  it('ignores storage events from another area or another key', () => {
    const memoryStorage = useMemoryStorage();

    const { result } = renderHook(() =>
      useLocalStorageState('watched:key', 'initial')
    );

    dispatchStorageEvent({
      key: 'watched:key',
      newValue: JSON.stringify('other-area'),
      storageArea: createMemoryStorage(),
    });

    expect(result.current[0]).toBe('initial');

    dispatchStorageEvent({
      key: 'another:key',
      newValue: JSON.stringify('other-key'),
      storageArea: memoryStorage,
    });

    expect(result.current[0]).toBe('initial');
  });

  it('restores the initial value when the entry is removed elsewhere', () => {
    const memoryStorage = useMemoryStorage();
    window.localStorage.setItem('watched:key', JSON.stringify('stored'));

    const { result } = renderHook(() =>
      useLocalStorageState('watched:key', 'initial')
    );

    expect(result.current[0]).toBe('stored');

    dispatchStorageEvent({
      key: 'watched:key',
      newValue: null,
      storageArea: memoryStorage,
    });

    expect(result.current[0]).toBe('initial');
  });

  it('ignores a storage event announcing the value it just wrote', () => {
    const memoryStorage = useMemoryStorage();

    const { result } = renderHook(() =>
      useLocalStorageState('watched:key', 'initial')
    );

    act(() => {
      result.current[1]('written');
    });

    dispatchStorageEvent({
      key: 'watched:key',
      newValue: JSON.stringify('written'),
      storageArea: memoryStorage,
    });

    expect(result.current[0]).toBe('written');
  });

  it('keeps the rendered value when a blocked write is echoed back by an event', () => {
    const memoryStorage = createMemoryStorage();
    const blockedStorage = {
      clear: memoryStorage.clear.bind(memoryStorage),
      getItem: memoryStorage.getItem.bind(memoryStorage),
      key: memoryStorage.key.bind(memoryStorage),
      get length() {
        return memoryStorage.length;
      },
      removeItem: memoryStorage.removeItem.bind(memoryStorage),
      setItem: vi.fn(() => {
        throw new Error('blocked');
      }),
    } satisfies Storage;
    stubProperty(window, 'localStorage', blockedStorage);

    const { result } = renderHook(() =>
      useLocalStorageState('blocked:key', 'initial')
    );

    act(() => {
      result.current[1]('written');
    });

    expect(result.current[0]).toBe('written');

    dispatchStorageEvent({
      key: 'blocked:key',
      newValue: JSON.stringify('written'),
      storageArea: blockedStorage,
    });

    expect(result.current[0]).toBe('written');
  });
});
