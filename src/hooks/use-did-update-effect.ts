import { useEffect, useRef, type DependencyList } from 'react';
import { useLatestRef } from './use-latest-ref.ts';

export function useDidUpdateEffect(
  effect: () => void | (() => void),
  dependencies: DependencyList
) {
  const didMountRef = useRef(false);
  const effectRef = useLatestRef(effect);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    return effectRef.current();
  }, [effectRef, ...dependencies]);
}
