import { useCallback, useEffect, useRef, useState } from 'react';
import { formatCoordinatePair } from '../utils/format-coordinates.ts';
import { useLatestRef } from '../hooks/use-latest-ref.ts';

export type GeolocationCoordinates = {
  latitude: number;
  longitude: number;
};

export const DEFAULT_CURRENT_GEOLOCATION_REQUEST_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 12_000,
  maximumAge: 60_000,
} as const satisfies PositionOptions;

export function getGeolocationErrorMessage(error: GeolocationPositionError) {
  return error.code === error.PERMISSION_DENIED
    ? 'Location permission was denied.'
    : error.code === error.POSITION_UNAVAILABLE
      ? 'Current location is unavailable.'
      : error.code === error.TIMEOUT
        ? 'Location lookup timed out.'
        : 'Location lookup failed.';
}

export function formatCurrentGeolocationSuccessMessage(
  coords: GeolocationCoordinates
) {
  return `Updated from ${formatCoordinatePair(coords)}`;
}

type CurrentGeolocationOptions = {
  onCoordinates: (coords: GeolocationCoordinates) => void;
  formatSuccessMessage?: (coords: GeolocationCoordinates) => string;
  requestOptions?: PositionOptions;
};

export function useCurrentGeolocation(options: CurrentGeolocationOptions) {
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  const onCoordinatesRef = useLatestRef(options.onCoordinates);
  const formatSuccessMessageRef = useLatestRef(options.formatSuccessMessage);
  const requestOptionsRef = useLatestRef(options.requestOptions);
  const isLocatingRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      isLocatingRef.current = false;
    };
  }, []);

  const finishLocating = useCallback((nextStatus: string | null) => {
    if (!isMountedRef.current) {
      return;
    }

    isLocatingRef.current = false;
    setIsLocating(false);
    setLocationStatus(nextStatus);
  }, []);

  const locateCurrentPosition = useCallback(() => {
    if (isLocatingRef.current) {
      return;
    }
    if (!('geolocation' in navigator)) {
      setLocationStatus('Geolocation is not available in this browser.');
      return;
    }

    isLocatingRef.current = true;
    setIsLocating(true);
    setLocationStatus(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMountedRef.current) {
          return;
        }
        const coords: GeolocationCoordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        onCoordinatesRef.current(coords);
        finishLocating(
          formatSuccessMessageRef.current?.(coords) ??
            formatCurrentGeolocationSuccessMessage(coords)
        );
      },
      (error) => finishLocating(getGeolocationErrorMessage(error)),
      requestOptionsRef.current ?? DEFAULT_CURRENT_GEOLOCATION_REQUEST_OPTIONS
    );
  }, [finishLocating]);

  return {
    isLocating,
    locateCurrentPosition,
    locationStatus,
  };
}
