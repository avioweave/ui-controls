import { useEffect, type DependencyList, type RefObject } from 'react';
import { useDidUpdateEffect } from '../hooks/use-did-update-effect.ts';
import { useLatestRef } from '../hooks/use-latest-ref.ts';

export function useStageControllerEffect<TController>(
  controllerRef: RefObject<TController | null>,
  effect: (controller: TController) => void,
  dependencies: DependencyList
) {
  const effectRef = useLatestRef(effect);

  useEffect(() => {
    const controller = controllerRef.current;
    if (controller === null) {
      return;
    }

    effectRef.current(controller);
  }, [controllerRef, effectRef, ...dependencies]);
}

export function useStageControllerDidUpdateEffect<TController>(
  controllerRef: RefObject<TController | null>,
  effect: (controller: TController) => void,
  dependencies: DependencyList
) {
  const effectRef = useLatestRef(effect);

  useDidUpdateEffect(() => {
    const controller = controllerRef.current;
    if (controller === null) {
      return;
    }

    effectRef.current(controller);
  }, [controllerRef, effectRef, ...dependencies]);
}
