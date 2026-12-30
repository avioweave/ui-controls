import { act, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { describe, it, expect } from 'vitest';
import { useDeviceMotion } from './use-device-motion.ts';

function Harness({ enabled = true }: { enabled?: boolean }) {
  const m = useDeviceMotion({ enabled });
  return createElement(
    'output',
    undefined,
    JSON.stringify({
      ax: m.acceleration.x,
      ay: m.acceleration.y,
      az: m.acceleration.z,
      gx: m.accelerationIncludingGravity.x,
      gy: m.accelerationIncludingGravity.y,
      gz: m.accelerationIncludingGravity.z,
      ra: m.rotationRate.alpha,
      rb: m.rotationRate.beta,
      rg: m.rotationRate.gamma,
      iv: m.interval,
      sup: m.supported,
    })
  );
}

function readOutput(): Record<string, unknown> {
  return JSON.parse(screen.getByRole('status').textContent ?? '{}') as Record<
    string,
    unknown
  >;
}

describe('useDeviceMotion', () => {
  it('returns initial zero state', () => {
    render(createElement(Harness));
    const out = readOutput();
    expect(out.ax).toBe(0);
    expect(out.ay).toBe(0);
    expect(out.az).toBe(0);
    expect(out.iv).toBe(0);
  });

  it('updates state from devicemotion event', () => {
    render(createElement(Harness));

    act(() => {
      window.dispatchEvent(
        new DeviceMotionEvent('devicemotion', {
          acceleration: { x: 1, y: 2, z: 3 },
          accelerationIncludingGravity: { x: 4, y: 5, z: 6 },
          rotationRate: { alpha: 10, beta: 20, gamma: 30 },
          interval: 16,
        })
      );
    });

    const out = readOutput();
    expect(out.ax).toBe(1);
    expect(out.ay).toBe(2);
    expect(out.az).toBe(3);
    expect(out.gx).toBe(4);
    expect(out.gy).toBe(5);
    expect(out.gz).toBe(6);
    expect(out.ra).toBe(10);
    expect(out.rb).toBe(20);
    expect(out.rg).toBe(30);
    expect(out.iv).toBe(16);
    expect(out.sup).toBe(true);
  });

  it('does not update when disabled', () => {
    render(createElement(Harness, { enabled: false }));

    act(() => {
      window.dispatchEvent(
        new DeviceMotionEvent('devicemotion', {
          acceleration: { x: 99, y: 99, z: 99 },
        })
      );
    });

    const out = readOutput();
    expect(out.ax).toBe(0);
  });

  it('handles missing acceleration fields gracefully', () => {
    render(createElement(Harness));

    act(() => {
      window.dispatchEvent(new DeviceMotionEvent('devicemotion', {}));
    });

    const out = readOutput();
    expect(out.ax).toBe(0);
    expect(out.ra).toBe(0);
  });

  it('reports supported after receiving an event', () => {
    render(createElement(Harness));

    act(() => {
      window.dispatchEvent(
        new DeviceMotionEvent('devicemotion', {
          acceleration: { x: 0.5, y: 0, z: 0 },
        })
      );
    });

    expect(readOutput().sup).toBe(true);
  });

  it('marks supported true on mount', () => {
    render(createElement(Harness));
    expect(readOutput().sup).toBe(true);
  });

  it('stays supported true when already supported', () => {
    const { rerender } = render(createElement(Harness));
    expect(readOutput().sup).toBe(true);

    rerender(createElement(Harness, { enabled: false }));
    rerender(createElement(Harness, { enabled: true }));
    expect(readOutput().sup).toBe(true);
  });
});
