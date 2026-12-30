import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { StrictMode, createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_CURRENT_GEOLOCATION_REQUEST_OPTIONS,
  formatCurrentGeolocationSuccessMessage,
  getGeolocationErrorMessage,
  useCurrentGeolocation,
} from './use-current-geolocation.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('useCurrentGeolocation helpers', () => {
  it('exposes stable default geolocation request options', () => {
    expect(DEFAULT_CURRENT_GEOLOCATION_REQUEST_OPTIONS).toEqual({
      enableHighAccuracy: true,
      timeout: 12_000,
      maximumAge: 60_000,
    });
  });

  it('formats the default success message from coordinates', () => {
    expect(
      formatCurrentGeolocationSuccessMessage({
        latitude: 47.62051,
        longitude: -122.34928,
      })
    ).toBe('Updated from 47.6205, -122.3493');
  });

  it('maps browser geolocation error codes into user-facing messages', () => {
    expect(
      getGeolocationErrorMessage(createMockGeolocationError(1, 1, 2, 3))
    ).toBe('Location permission was denied.');
    expect(
      getGeolocationErrorMessage(createMockGeolocationError(2, 1, 2, 3))
    ).toBe('Current location is unavailable.');
    expect(
      getGeolocationErrorMessage(createMockGeolocationError(3, 1, 2, 3))
    ).toBe('Location lookup timed out.');
    expect(
      getGeolocationErrorMessage(createMockGeolocationError(9, 1, 2, 3))
    ).toBe('Location lookup failed.');
  });
});

describe('useCurrentGeolocation', () => {
  const originalNavigator = globalThis.navigator;

  afterEach(() => {
    cleanup();
    stubProperty(globalThis, 'navigator', originalNavigator);
  });

  it('reports missing browser geolocation support', () => {
    const onCoordinates = vi.fn();

    stubProperty(globalThis, 'navigator', {});

    function Harness() {
      const { locationStatus, locateCurrentPosition } = useCurrentGeolocation({
        onCoordinates,
      });

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, locationStatus ?? 'idle'),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => locateCurrentPosition(),
          },
          'Locate'
        )
      );
    }

    render(createElement(Harness));
    fireEvent.click(screen.getByRole('button', { name: 'Locate' }));
    expect(
      screen.getByText('Geolocation is not available in this browser.')
    ).toBeInTheDocument();
  });

  it('returns the located coordinates and success message', () => {
    const onCoordinates = vi.fn();
    const getCurrentPosition = vi.fn<
      (
        success: PositionCallback,
        error?: PositionErrorCallback | null,
        options?: PositionOptions
      ) => void
    >((success) => {
      success({
        coords: {
          latitude: 47.62051,
          longitude: -122.34928,
        },
      } as GeolocationPosition);
    });

    stubProperty(globalThis, 'navigator', {
      geolocation: {
        getCurrentPosition,
      },
    });

    function Harness() {
      const { isLocating, locationStatus, locateCurrentPosition } =
        useCurrentGeolocation({
          onCoordinates,
        });

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, isLocating ? 'locating' : 'idle'),
        createElement('output', undefined, locationStatus ?? 'none'),
        createElement(
          'button',
          {
            type: 'button',
            onClick: () => locateCurrentPosition(),
          },
          'Locate'
        )
      );
    }

    render(createElement(Harness));

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Locate' }));
    });

    expect(onCoordinates).toHaveBeenCalledWith({
      latitude: 47.62051,
      longitude: -122.34928,
    });
    expect(
      screen.getByText('Updated from 47.6205, -122.3493')
    ).toBeInTheDocument();
    expect(getCurrentPosition).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      DEFAULT_CURRENT_GEOLOCATION_REQUEST_OPTIONS
    );
  });
  it('reports a geolocation error and ignores repeat requests while locating', () => {
    const onCoordinates = vi.fn();
    let errorCallback: PositionErrorCallback | null = null;
    const getCurrentPosition = vi.fn<
      (
        success: PositionCallback,
        error?: PositionErrorCallback | null,
        options?: PositionOptions
      ) => void
    >((_success, error) => {
      errorCallback = error ?? null;
    });

    stubProperty(globalThis, 'navigator', {
      geolocation: { getCurrentPosition },
    });

    function Harness() {
      const { isLocating, locationStatus, locateCurrentPosition } =
        useCurrentGeolocation({
          onCoordinates,
          formatSuccessMessage: () => 'Custom success',
          requestOptions: { timeout: 1 },
        });

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, isLocating ? 'locating' : 'idle'),
        createElement('output', undefined, locationStatus ?? 'none'),
        createElement(
          'button',
          { type: 'button', onClick: () => locateCurrentPosition() },
          'Locate'
        )
      );
    }

    render(createElement(Harness));

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Locate' }));
    });

    expect(screen.getByText('locating')).toBeInTheDocument();
    expect(getCurrentPosition).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      { timeout: 1 }
    );

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Locate' }));
    });

    expect(getCurrentPosition).toHaveBeenCalledTimes(1);

    act(() => {
      errorCallback?.(createMockGeolocationError(1, 1, 2, 3));
    });

    expect(
      screen.getByText('Location permission was denied.')
    ).toBeInTheDocument();
    expect(screen.getByText('idle')).toBeInTheDocument();
  });

  it('still locates after the mount effect is torn down and re-run', () => {
    const onCoordinates = vi.fn();
    const getCurrentPosition = vi.fn<
      (
        success: PositionCallback,
        error?: PositionErrorCallback | null,
        options?: PositionOptions
      ) => void
    >((success) => {
      success({
        coords: {
          latitude: 47.62051,
          longitude: -122.34928,
        },
      } as GeolocationPosition);
    });

    stubProperty(globalThis, 'navigator', {
      geolocation: { getCurrentPosition },
    });

    function Harness() {
      const { isLocating, locationStatus, locateCurrentPosition } =
        useCurrentGeolocation({
          onCoordinates,
        });

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, isLocating ? 'locating' : 'idle'),
        createElement('output', undefined, locationStatus ?? 'none'),
        createElement(
          'button',
          { type: 'button', onClick: () => locateCurrentPosition() },
          'Locate'
        )
      );
    }

    render(createElement(StrictMode, undefined, createElement(Harness)));

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Locate' }));
    });

    expect(onCoordinates).toHaveBeenCalledWith({
      latitude: 47.62051,
      longitude: -122.34928,
    });
    expect(
      screen.getByText('Updated from 47.6205, -122.3493')
    ).toBeInTheDocument();
    expect(screen.getByText('idle')).toBeInTheDocument();
  });

  it('leaves isLocating recoverable across repeated locate requests in StrictMode', () => {
    const onCoordinates = vi.fn();
    let errorCallback: PositionErrorCallback | null = null;
    const getCurrentPosition = vi.fn<
      (
        success: PositionCallback,
        error?: PositionErrorCallback | null,
        options?: PositionOptions
      ) => void
    >((_success, error) => {
      errorCallback = error ?? null;
    });

    stubProperty(globalThis, 'navigator', {
      geolocation: { getCurrentPosition },
    });

    function Harness() {
      const { isLocating, locationStatus, locateCurrentPosition } =
        useCurrentGeolocation({
          onCoordinates,
        });

      return createElement(
        'div',
        undefined,
        createElement('output', undefined, isLocating ? 'locating' : 'idle'),
        createElement('output', undefined, locationStatus ?? 'none'),
        createElement(
          'button',
          { type: 'button', onClick: () => locateCurrentPosition() },
          'Locate'
        )
      );
    }

    render(createElement(StrictMode, undefined, createElement(Harness)));

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Locate' }));
    });

    expect(screen.getByText('locating')).toBeInTheDocument();

    act(() => {
      errorCallback?.(createMockGeolocationError(3, 1, 2, 3));
    });

    expect(screen.getByText('Location lookup timed out.')).toBeInTheDocument();
    expect(screen.getByText('idle')).toBeInTheDocument();

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Locate' }));
    });

    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
    expect(screen.getByText('locating')).toBeInTheDocument();
  });

  it('drops late geolocation callbacks that arrive after unmount', () => {
    const onCoordinates = vi.fn();
    let successCallback: PositionCallback | null = null;
    let errorCallback: PositionErrorCallback | null = null;

    stubProperty(globalThis, 'navigator', {
      geolocation: {
        getCurrentPosition: vi.fn(
          (success: PositionCallback, error?: PositionErrorCallback | null) => {
            successCallback = success;
            errorCallback = error ?? null;
          }
        ),
      },
    });

    function Harness() {
      const { locateCurrentPosition } = useCurrentGeolocation({
        onCoordinates,
      });

      return createElement(
        'button',
        { type: 'button', onClick: () => locateCurrentPosition() },
        'Locate'
      );
    }

    const { unmount } = render(createElement(Harness));

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Locate' }));
    });

    unmount();

    act(() => {
      successCallback?.({
        coords: { latitude: 1, longitude: 2 },
      } as GeolocationPosition);
      errorCallback?.(createMockGeolocationError(3, 1, 2, 3));
    });

    expect(onCoordinates).not.toHaveBeenCalled();
  });
});

function createMockGeolocationError(
  code: number,
  permissionDenied: number,
  positionUnavailable: number,
  timeout: number
) {
  return {
    code,
    PERMISSION_DENIED: permissionDenied,
    POSITION_UNAVAILABLE: positionUnavailable,
    TIMEOUT: timeout,
    message: '',
  } as GeolocationPositionError;
}
