export function readLocalStorageValue<T>(
  key: string,
  initialValue: T,
  normalize: (value: T) => T
) {
  if (typeof window === 'undefined') {
    return normalize(initialValue);
  }

  let stored: string | null;
  try {
    stored = window.localStorage.getItem(key);
  } catch {
    return normalize(initialValue);
  }

  if (stored === null) {
    return normalize(initialValue);
  }

  return parseStoredLocalStorageValue(stored, initialValue, normalize);
}

export function parseStoredLocalStorageValue<T>(
  stored: string,
  initialValue: T,
  normalize: (value: T) => T
) {
  try {
    return normalize(JSON.parse(stored) as T);
  } catch {
    return normalize(initialValue);
  }
}
