import { fireEvent, render, screen } from '@testing-library/react';
import { createElement, useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  createStoredTabFallbackNormalizer,
  useStoredFallbackTabState,
  useStoredTabState,
} from './use-stored-tab-state.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('stored tab helpers', () => {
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

  it('migrates a legacy stored tab to a safer fallback tab', () => {
    const normalize = createStoredTabFallbackNormalizer<
      'analysis' | 'basics' | 'coordinate-scan'
    >('analysis', 'basics');

    expect(normalize('analysis')).toBe('basics');
    expect(normalize('basics')).toBe('basics');
    expect(normalize('coordinate-scan')).toBe('coordinate-scan');
  });

  it('normalizes a stored tab value through the fallback hook', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem('tabs:key', JSON.stringify('analysis'));

    function Harness() {
      const [value] = useStoredFallbackTabState(
        'tabs:key',
        'basics',
        'analysis',
        'basics'
      );
      return createElement('output', undefined, value);
    }

    render(createElement(Harness));
    expect(screen.getByText('basics')).toBeInTheDocument();
  });

  it('uses identity normalizer when no options are provided', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem('tabs:plain', JSON.stringify('settings'));

    function Harness() {
      const [value] = useStoredTabState('tabs:plain', 'overview');
      return createElement('output', undefined, value);
    }

    render(createElement(Harness));
    expect(screen.getByText('settings')).toBeInTheDocument();
  });

  it('does not rewrite the legacy value when set after mount', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem('tabs:fallback', JSON.stringify('analysis'));

    function Harness() {
      const [tab, setTab] = useStoredFallbackTabState(
        'tabs:fallback',
        'basics',
        'analysis',
        'basics'
      );
      return createElement(
        'div',
        undefined,
        createElement('output', undefined, tab),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => setTab('analysis'),
          },
          'Select Analysis'
        )
      );
    }

    render(createElement(Harness));
    expect(screen.getByText('basics')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Select Analysis' }));
    expect(screen.getByText('analysis')).toBeInTheDocument();
    expect(window.localStorage.getItem('tabs:fallback')).toBe(
      JSON.stringify('analysis')
    );
  });

  it('allows selecting any tab after initial normalization', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());

    function Harness() {
      const [tab, setTab] = useStoredFallbackTabState(
        'tabs:multi',
        'basics',
        'analysis',
        'basics'
      );
      const [clicks, setClicks] = useState(0);
      return createElement(
        'div',
        undefined,
        createElement('output', undefined, tab),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => {
              setTab('analysis');
              setClicks((c) => c + 1);
            },
          },
          'Analysis'
        ),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => {
              setTab('coordinate-scan' as 'basics');
              setClicks((c) => c + 1);
            },
          },
          'Scan'
        ),
        createElement('span', { 'data-testid': 'clicks' }, String(clicks))
      );
    }

    render(createElement(Harness));
    expect(screen.getByText('basics')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Analysis' }));
    expect(screen.getByText('analysis')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Scan' }));
    expect(screen.getByText('coordinate-scan')).toBeInTheDocument();
  });
});
