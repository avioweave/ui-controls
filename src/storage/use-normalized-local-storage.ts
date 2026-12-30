import { useLocalStorageStateWithTransform } from './use-local-storage.ts';

export function useNormalizedLocalStorageState<T>(
  key: string,
  initialValue: T,
  normalize: (value: T) => T
) {
  const [value, setValue] = useLocalStorageStateWithTransform(
    key,
    initialValue,
    normalize
  );

  return [value, setValue] as const;
}
