type StubbedProperty = {
  readonly target: object;
  readonly key: PropertyKey;
  readonly original: PropertyDescriptor | undefined;
};

const stubbed: StubbedProperty[] = [];

/**
 * Replace a property for the duration of one test.
 *
 * `vi.restoreAllMocks()` cannot undo `Object.defineProperty`, so a hand-rolled
 * stub survives into every later test in the file. Recording the original
 * descriptor here lets `restoreStubbedProperties` put it back — including
 * deleting properties that did not exist before.
 */
export function stubProperty(target: object, key: PropertyKey, value: unknown) {
  stubbed.push({
    target,
    key,
    original: Object.getOwnPropertyDescriptor(target, key),
  });

  Object.defineProperty(target, key, {
    value,
    configurable: true,
    writable: true,
  });
}

/** Undo every `stubProperty` call, most recent first. */
export function restoreStubbedProperties() {
  while (stubbed.length > 0) {
    const entry = stubbed.pop();
    if (!entry) {
      return;
    }

    if (entry.original === undefined) {
      delete (entry.target as Record<PropertyKey, unknown>)[entry.key];
      continue;
    }

    Object.defineProperty(entry.target, entry.key, entry.original);
  }
}
