import { useEffect, useState } from 'react';

export type DeviceMotionState = {
  acceleration: { x: number; y: number; z: number };
  accelerationIncludingGravity: { x: number; y: number; z: number };
  rotationRate: { alpha: number; beta: number; gamma: number };
  interval: number;
  supported: boolean;
};

const ZERO_ACCEL = { x: 0, y: 0, z: 0 };
const ZERO_ROTATION = { alpha: 0, beta: 0, gamma: 0 };

const INITIAL_STATE: DeviceMotionState = {
  acceleration: ZERO_ACCEL,
  accelerationIncludingGravity: ZERO_ACCEL,
  rotationRate: ZERO_ROTATION,
  interval: 0,
  supported: false,
};

export type UseDeviceMotionOptions = {
  enabled?: boolean;
};

function isSupported(): boolean {
  return 'DeviceMotionEvent' in globalThis;
}

export function useDeviceMotion(
  options: UseDeviceMotionOptions = {}
): DeviceMotionState {
  const { enabled = true } = options;
  const [state, setState] = useState<DeviceMotionState>(INITIAL_STATE);

  useEffect(() => {
    if (!enabled || !isSupported()) {
      return;
    }

    setState((s) => (s.supported ? s : { ...s, supported: true }));

    const handler = (event: DeviceMotionEvent) => {
      const a = event.acceleration;
      const ag = event.accelerationIncludingGravity;
      const r = event.rotationRate;

      setState({
        acceleration: {
          x: a?.x ?? 0,
          y: a?.y ?? 0,
          z: a?.z ?? 0,
        },
        accelerationIncludingGravity: {
          x: ag?.x ?? 0,
          y: ag?.y ?? 0,
          z: ag?.z ?? 0,
        },
        rotationRate: {
          alpha: r?.alpha ?? 0,
          beta: r?.beta ?? 0,
          gamma: r?.gamma ?? 0,
        },
        interval: event.interval ?? 0,
        supported: true,
      });
    };

    window.addEventListener('devicemotion', handler);
    return () => window.removeEventListener('devicemotion', handler);
  }, [enabled]);

  return state;
}
