import { useRef } from 'react';
import { useLocalStorageStateWithTransform } from './use-local-storage.ts';

type StoredTabStateOptions<TTabId extends string> = {
  normalizeInitialValue?: (value: TTabId) => TTabId;
};

export function createStoredTabFallbackNormalizer<TTabId extends string>(
  legacyValue: TTabId,
  fallbackValue: TTabId
) {
  return (value: TTabId) => (value === legacyValue ? fallbackValue : value);
}

export function useStoredTabState<TTabId extends string>(
  storageKey: string,
  initialValue: TTabId,
  options?: StoredTabStateOptions<TTabId>
) {
  const normalizeInitial = options?.normalizeInitialValue ?? identity;
  const initializedRef = useRef(false);

  const normalize = (value: TTabId): TTabId => {
    if (initializedRef.current) return value;
    initializedRef.current = true;
    return normalizeInitial(value);
  };

  return useLocalStorageStateWithTransform<TTabId>(
    storageKey,
    initialValue,
    normalize
  );
}

export function useStoredFallbackTabState<TTabId extends string>(
  storageKey: string,
  initialValue: TTabId,
  legacyValue: TTabId,
  fallbackValue: TTabId
) {
  return useStoredTabState(storageKey, initialValue, {
    normalizeInitialValue: createStoredTabFallbackNormalizer(
      legacyValue,
      fallbackValue
    ),
  });
}

function identity<T>(value: T) {
  return value;
}
