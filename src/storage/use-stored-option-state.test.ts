import { render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { useStoredOptionState } from './use-stored-option-state.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('useStoredOptionState', () => {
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

  it('normalizes invalid stored option ids back to a valid fallback', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem('option:key', JSON.stringify('unknown'));

    function Harness() {
      const [value] = useStoredOptionState('option:key', 'distribution', [
        'distribution',
        'occupancy',
        'avalanche',
      ] as const);
      return createElement('output', undefined, value);
    }

    render(createElement(Harness));
    expect(screen.getByText('distribution')).toBeInTheDocument();
  });
});
