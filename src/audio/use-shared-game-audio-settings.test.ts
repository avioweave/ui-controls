import { fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  clampGameAudioVolume,
  useSharedGameAudioSettings,
} from './use-shared-game-audio-settings.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('shared game audio settings', () => {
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

  it('clamps persisted audio volumes into whole-number percentages', () => {
    expect(clampGameAudioVolume(Number.NaN)).toBe(70);
    expect(clampGameAudioVolume(-5)).toBe(0);
    expect(clampGameAudioVolume(82.6)).toBe(83);
    expect(clampGameAudioVolume(400)).toBe(100);
  });

  it('reads and updates shared audio settings', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem(
      'games:audio-music-enabled',
      JSON.stringify(true)
    );
    window.localStorage.setItem(
      'games:audio-music-volume',
      JSON.stringify(82.6)
    );

    function Harness() {
      const settings = useSharedGameAudioSettings();

      return createElement(
        'div',
        undefined,
        createElement(
          'output',
          undefined,
          `${settings.musicEnabled ? 'on' : 'off'}:${settings.musicVolume}`
        ),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => {
              settings.setMusicEnabled(false);
              settings.setMusicVolume(15.2);
            },
          },
          'Update'
        )
      );
    }

    render(createElement(Harness));

    expect(screen.getByText('on:83')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByText('off:15')).toBeInTheDocument();
  });

  it('defaults the new channels to enabled at their documented volumes', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());

    function Harness() {
      const s = useSharedGameAudioSettings();
      return createElement(
        'output',
        undefined,
        [
          `${s.masterEnabled ? 'on' : 'off'}:${s.masterVolume}`,
          `${s.ambientEnabled ? 'on' : 'off'}:${s.ambientVolume}`,
          `${s.uiEnabled ? 'on' : 'off'}:${s.uiVolume}`,
        ].join('|')
      );
    }

    render(createElement(Harness));
    expect(screen.getByText('on:100|on:60|on:80')).toBeInTheDocument();
  });

  it('clamps garbage stored values for the new channels too', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());
    window.localStorage.setItem('games:audio-master-volume', '"not a number"');
    window.localStorage.setItem(
      'games:audio-ambient-volume',
      JSON.stringify(412.7)
    );
    window.localStorage.setItem('games:audio-ui-volume', JSON.stringify(-9));
    window.localStorage.setItem(
      'games:audio-ui-enabled',
      JSON.stringify(false)
    );

    function Harness() {
      const s = useSharedGameAudioSettings();
      return createElement(
        'output',
        undefined,
        [
          s.masterVolume,
          s.ambientVolume,
          s.uiVolume,
          s.uiEnabled ? 'on' : 'off',
        ].join('|')
      );
    }

    render(createElement(Harness));
    expect(screen.getByText('70|100|0|off')).toBeInTheDocument();
  });

  it('persists an updated master volume under the shared key convention', () => {
    stubProperty(window, 'localStorage', createMemoryStorage());

    function Harness() {
      const s = useSharedGameAudioSettings();
      return createElement(
        'button',
        { type: 'button', onClick: () => s.setMasterVolume(33.4) },
        'Update'
      );
    }

    render(createElement(Harness));
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(window.localStorage.getItem('games:audio-master-volume')).toBe('33');
  });
});
