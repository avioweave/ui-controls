import { useEffect, useState } from 'react';

export type DeviceOrientationState = {
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
  absolute: boolean;
  supported: boolean;
};

const INITIAL_STATE: DeviceOrientationState = {
  alpha: null,
  beta: null,
  gamma: null,
  absolute: false,
  supported: false,
};

export type UseDeviceOrientationOptions = {
  enabled?: boolean;
  absolute?: boolean;
};

function isSupported(): boolean {
  return 'DeviceOrientationEvent' in globalThis;
}

export function useDeviceOrientation(
  options: UseDeviceOrientationOptions = {}
): DeviceOrientationState {
  const { enabled = true, absolute: preferAbsolute = false } = options;
  const [state, setState] = useState<DeviceOrientationState>(INITIAL_STATE);

  useEffect(() => {
    if (!enabled || !isSupported()) {
      return;
    }

    setState((s) => (s.supported ? s : { ...s, supported: true }));

    const useAbsolute =
      preferAbsolute && 'ondeviceorientationabsolute' in window;
    const eventName = useAbsolute
      ? 'deviceorientationabsolute'
      : 'deviceorientation';

    const handler = (event: DeviceOrientationEvent) => {
      setState({
        alpha: event.alpha,
        beta: event.beta,
        gamma: event.gamma,
        absolute: event.absolute,
        supported: true,
      });
    };

    window.addEventListener(eventName, handler as EventListener);
    return () =>
      window.removeEventListener(eventName, handler as EventListener);
  }, [enabled, preferAbsolute]);

  return state;
}
