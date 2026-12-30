import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  parseStoredLocalStorageValue,
  readLocalStorageValue,
} from './local-storage.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('local storage helpers', () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    stubProperty(globalThis, 'window', originalWindow);
  });

  it('parses stored JSON and normalizes the result', () => {
    expect(
      parseStoredLocalStorageValue('12.8', 0, (value) => Math.trunc(value))
    ).toBe(12);
  });

  it('falls back to the normalized initial value when stored JSON is invalid', () => {
    expect(
      parseStoredLocalStorageValue('{not-json', 5.9, (value) =>
        Math.trunc(value)
      )
    ).toBe(5);
  });

  it('reads from local storage when available', () => {
    stubProperty(globalThis, 'window', {
      localStorage: {
        getItem: vi
          .fn<(key: string) => string | null>()
          .mockReturnValue('{"value":4}'),
      },
    });

    expect(
      readLocalStorageValue('demo:key', { value: 0 }, (value) => value)
    ).toEqual({ value: 4 });
  });

  it('falls back when local storage returns null or throws', () => {
    stubProperty(globalThis, 'window', {
      localStorage: {
        getItem: vi
          .fn<(key: string) => string | null>()
          .mockReturnValueOnce(null)
          .mockImplementationOnce(() => {
            throw new Error('storage blocked');
          }),
      },
    });

    const normalize = (value: number) => Math.max(0, Math.trunc(value));

    expect(readLocalStorageValue('missing:key', 7.9, normalize)).toBe(7);
    expect(readLocalStorageValue('blocked:key', 3.2, normalize)).toBe(3);
  });

  it('falls back to the normalized initial value when window is unavailable', () => {
    stubProperty(globalThis, 'window', undefined);

    expect(
      readLocalStorageValue('server:key', -4.8, (value) => Math.abs(value))
    ).toBe(4.8);
  });
});
