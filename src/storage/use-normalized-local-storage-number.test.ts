import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { useNormalizedLocalStorageNumber } from './use-normalized-local-storage-number.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('useNormalizedLocalStorageNumber', () => {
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

  it('applies the numeric normalizer to the stored value', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem('normalized:number', JSON.stringify(-4.8));

    function Harness() {
      const [value] = useNormalizedLocalStorageNumber(
        'normalized:number',
        0,
        (input) => Math.max(0, Math.trunc(input))
      );
      return createElement('output', undefined, String(value));
    }

    render(createElement(Harness));
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
