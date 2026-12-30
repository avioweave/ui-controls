import { fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { useNormalizedLocalStorageState } from './use-normalized-local-storage.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('useNormalizedLocalStorageState', () => {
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
    storageState.clear();
    stubProperty(window, 'localStorage', originalLocalStorage);
  });

  it('normalizes both initial and updated values', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem('normalized:key', JSON.stringify(8.9));

    function Harness() {
      const [value, setValue] = useNormalizedLocalStorageState(
        'normalized:key',
        0,
        (input) => Math.max(0, Math.trunc(input))
      );

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, String(value)),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => setValue(12.4),
          },
          'Update'
        )
      );
    }

    render(createElement(Harness));

    expect(screen.getByText('8')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByText('12')).toBeInTheDocument();
  });
});
