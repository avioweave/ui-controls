import { useNormalizedLocalStorageState } from './use-normalized-local-storage.ts';

export function useNormalizedLocalStorageVector3(
  key: string,
  initialValue: readonly [number, number, number]
) {
  return useNormalizedLocalStorageState<[number, number, number]>(
    key,
    normalizeStoredVector3(initialValue, initialValue),
    (value) => normalizeStoredVector3(value, initialValue)
  );
}

function normalizeStoredVector3(
  value: unknown,
  fallback: readonly [number, number, number]
): [number, number, number] {
  if (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every((entry) => typeof entry === 'number' && Number.isFinite(entry))
  ) {
    return [Number(value[0]), Number(value[1]), Number(value[2])];
  }

  return [fallback[0], fallback[1], fallback[2]];
}
