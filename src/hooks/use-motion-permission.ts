import { useCallback, useState } from 'react';

export type MotionPermissionState =
  'prompt' | 'granted' | 'denied' | 'unsupported';

type DeviceMotionEventWithPermission = {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

export type UseMotionPermissionResult = {
  state: MotionPermissionState;
  request: () => Promise<MotionPermissionState>;
};

function detectInitialState(): MotionPermissionState {
  if (!('DeviceMotionEvent' in globalThis)) {
    return 'unsupported';
  }

  const ctor = DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;
  if (typeof ctor.requestPermission !== 'function') {
    return 'granted';
  }

  return 'prompt';
}

export function useMotionPermission(): UseMotionPermissionResult {
  const [state, setState] = useState<MotionPermissionState>(detectInitialState);

  const request = useCallback(async (): Promise<MotionPermissionState> => {
    if (!('DeviceMotionEvent' in globalThis)) {
      setState('unsupported');
      return 'unsupported';
    }

    const ctor =
      DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;

    if (typeof ctor.requestPermission !== 'function') {
      setState('granted');
      return 'granted';
    }

    try {
      const result = await ctor.requestPermission();
      setState(result);
      return result;
    } catch {
      setState('denied');
      return 'denied';
    }
  }, []);

  return { state, request };
}
