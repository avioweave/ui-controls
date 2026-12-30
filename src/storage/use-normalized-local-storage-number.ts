import { useNormalizedLocalStorageState } from './use-normalized-local-storage.ts';

export function useNormalizedLocalStorageNumber(
  key: string,
  initialValue: number,
  normalize: (value: number) => number
) {
  return useNormalizedLocalStorageState(key, initialValue, normalize);
}
