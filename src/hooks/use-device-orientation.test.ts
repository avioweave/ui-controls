import { act, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { describe, it, expect } from 'vitest';
import { useDeviceOrientation } from './use-device-orientation.ts';

function Harness({
  enabled = true,
  absolute = false,
}: {
  enabled?: boolean;
  absolute?: boolean;
}) {
  const o = useDeviceOrientation({ enabled, absolute });
  return createElement(
    'output',
    undefined,
    JSON.stringify({
      a: o.alpha,
      b: o.beta,
      g: o.gamma,
      abs: o.absolute,
      sup: o.supported,
    })
  );
}

function readOutput(): Record<string, unknown> {
  return JSON.parse(screen.getByRole('status').textContent ?? '{}') as Record<
    string,
    unknown
  >;
}

function fireOrientation(alpha: number, beta: number, gamma: number) {
  const event = new Event('deviceorientation') as DeviceOrientationEvent;
  Object.defineProperties(event, {
    alpha: { value: alpha },
    beta: { value: beta },
    gamma: { value: gamma },
    absolute: { value: false },
  });
  window.dispatchEvent(event);
}

describe('useDeviceOrientation', () => {
  it('returns initial null state', () => {
    render(createElement(Harness));
    const out = readOutput();
    expect(out.a).toBeNull();
    expect(out.b).toBeNull();
    expect(out.g).toBeNull();
    expect(out.abs).toBe(false);
  });

  it('updates state from orientation event', () => {
    render(createElement(Harness));

    act(() => {
      fireOrientation(90, 45, -30);
    });

    const out = readOutput();
    expect(out.a).toBe(90);
    expect(out.b).toBe(45);
    expect(out.g).toBe(-30);
    expect(out.sup).toBe(true);
  });

  it('does not update when disabled', () => {
    render(createElement(Harness, { enabled: false }));

    act(() => {
      fireOrientation(180, 10, 20);
    });

    const out = readOutput();
    expect(out.a).toBeNull();
  });

  it('marks supported true on mount', () => {
    render(createElement(Harness));
    expect(readOutput().sup).toBe(true);
  });

  it('stays supported true across re-enables', () => {
    const { rerender } = render(createElement(Harness));
    expect(readOutput().sup).toBe(true);

    rerender(createElement(Harness, { enabled: false }));
    rerender(createElement(Harness, { enabled: true }));
    expect(readOutput().sup).toBe(true);
  });
});
