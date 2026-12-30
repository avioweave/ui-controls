import type { DependencyList, RefObject } from 'react';
import { useEffect, useRef } from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';

export function useMountedStageController<
  TController extends { dispose: () => void },
>(
  stageRef: RefObject<HTMLDivElement | null>,
  createController: (mount: HTMLDivElement) => TController,
  dependencies: DependencyList,
  isEnabled = true
) {
  const controllerRef = useRef<TController | null>(null);
  const createControllerRef = useLatestRef(createController);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const mount = stageRef.current;
    if (!mount) {
      return;
    }

    const controller = createControllerRef.current(mount);
    controllerRef.current = controller;

    return () => {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
      controller.dispose();
    };
  }, [createControllerRef, isEnabled, stageRef, ...dependencies]);

  return controllerRef;
}
