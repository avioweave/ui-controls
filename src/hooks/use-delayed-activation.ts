import { useEffect, useState } from 'react';

export function useDelayedActivation(isActive: boolean, delayMs: number) {
  const [delayedIsActive, setDelayedIsActive] = useState(
    isActive && delayMs <= 0
  );

  useEffect(() => {
    if (!isActive) {
      setDelayedIsActive(false);
      return;
    }

    if (delayMs <= 0) {
      setDelayedIsActive(true);
      return;
    }

    const timeoutId = globalThis.setTimeout(() => {
      setDelayedIsActive(true);
    }, delayMs);

    return () => {
      globalThis.clearTimeout(timeoutId);
    };
  }, [delayMs, isActive]);

  return delayedIsActive;
}
