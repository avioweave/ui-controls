import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { useNormalizedLocalStorageVector3 } from './use-normalized-local-storage-vector3.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('useNormalizedLocalStorageVector3', () => {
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

  it('keeps only finite numeric vector entries', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem(
      'normalized:vector3',
      JSON.stringify([1, Number.POSITIVE_INFINITY, 3])
    );

    function Harness() {
      const [value] = useNormalizedLocalStorageVector3(
        'normalized:vector3',
        [4, 5, 6]
      );
      return createElement('output', undefined, value.join(','));
    }

    render(createElement(Harness));
    expect(screen.getByText('4,5,6')).toBeInTheDocument();
  });
});
