import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  parseStoredLocalStorageValue,
  readLocalStorageValue,
} from './local-storage.ts';

export function useLocalStorageState<T>(key: string, initialValue: T) {
  return useLocalStorageStateWithTransform(key, initialValue);
}

export function useLocalStorageStateWithTransform<T>(
  key: string,
  initialValue: T,
  normalize: (value: T) => T = identity
) {
  const [value, setValue] = useState<T>(() =>
    readLocalStorageValue(key, initialValue, normalize)
  );
  const valueRef = useRef(value);
  const storedKeyRef = useRef(key);
  const storedSerializedValueRef = useRef<string | null>(JSON.stringify(value));
  const currentSerializedValueRef = useRef(JSON.stringify(value));
  const initialValueRef = useRef(initialValue);
  const normalizeRef = useRef(normalize);

  valueRef.current = value;
  initialValueRef.current = initialValue;
  normalizeRef.current = normalize;

  useEffect(() => {
    if (storedKeyRef.current === key) {
      return;
    }

    const nextValue = readLocalStorageValue(
      key,
      initialValue,
      normalizeRef.current
    );
    storedKeyRef.current = key;
    const nextSerializedValue = JSON.stringify(nextValue);
    storedSerializedValueRef.current = nextSerializedValue;
    const previousSerializedValue = currentSerializedValueRef.current;
    currentSerializedValueRef.current = nextSerializedValue;
    valueRef.current = nextValue;
    setValue((currentValue) =>
      previousSerializedValue === nextSerializedValue ? currentValue : nextValue
    );
  }, [initialValue, key]);

  const setStoredValue = useCallback<Dispatch<SetStateAction<T>>>(
    (nextValueOrUpdater) => {
      const previousValue = valueRef.current;
      const nextValue =
        typeof nextValueOrUpdater === 'function'
          ? (nextValueOrUpdater as (currentValue: T) => T)(previousValue)
          : nextValueOrUpdater;
      const normalizedNextValue = normalizeRef.current(nextValue);
      const serializedValue = JSON.stringify(normalizedNextValue);
      const previousSerializedValue = currentSerializedValueRef.current;

      if (
        storedKeyRef.current !== key ||
        storedSerializedValueRef.current !== serializedValue
      ) {
        try {
          window.localStorage.setItem(key, serializedValue);
          storedKeyRef.current = key;
          storedSerializedValueRef.current = serializedValue;
        } catch {
          // Keep state responsive even when storage writes fail.
        }
      }

      currentSerializedValueRef.current = serializedValue;
      valueRef.current = normalizedNextValue;
      setValue((currentValue) =>
        previousSerializedValue === serializedValue
          ? currentValue
          : normalizedNextValue
      );
    },
    [key]
  );

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage || event.key !== key) {
        return;
      }

      const nextValue =
        event.newValue === null
          ? normalizeRef.current(initialValueRef.current)
          : parseStoredLocalStorageValue(
              event.newValue,
              initialValueRef.current,
              normalizeRef.current
            );
      const nextSerializedValue =
        event.newValue ?? JSON.stringify(nextValue ?? initialValueRef.current);

      if (
        storedKeyRef.current === key &&
        storedSerializedValueRef.current === nextSerializedValue
      ) {
        return;
      }

      const previousSerializedValue = currentSerializedValueRef.current;
      storedKeyRef.current = key;
      storedSerializedValueRef.current = nextSerializedValue;
      currentSerializedValueRef.current = nextSerializedValue;
      valueRef.current = nextValue;
      setValue((currentValue) =>
        previousSerializedValue === nextSerializedValue
          ? currentValue
          : nextValue
      );
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  return [value, setStoredValue] as const;
}

function identity<T>(value: T) {
  return value;
}
