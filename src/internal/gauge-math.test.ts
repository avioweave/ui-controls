// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  clampFinite,
  clampToRange,
  niceTickInterval,
  polarToCartesian,
} from './gauge-math.ts';

describe('clampFinite', () => {
  it('passes through finite values', () => {
    expect(clampFinite(42, 0)).toBe(42);
    expect(clampFinite(-500, 0)).toBe(-500);
  });

  it('returns fallback for non-finite values', () => {
    expect(clampFinite(NaN, 7)).toBe(7);
    expect(clampFinite(Infinity, 7)).toBe(7);
    expect(clampFinite(-Infinity, 7)).toBe(7);
  });
});

describe('polarToCartesian', () => {
  it('returns the top of the circle at 0 degrees', () => {
    const p = polarToCartesian(100, 100, 50, 0);
    expect(p.x).toBeCloseTo(100);
    expect(p.y).toBeCloseTo(50);
  });

  it('returns the right of the circle at 90 degrees', () => {
    const p = polarToCartesian(100, 100, 50, 90);
    expect(p.x).toBeCloseTo(150);
    expect(p.y).toBeCloseTo(100);
  });
});

describe('niceTickInterval', () => {
  it('keeps the familiar 20-knot step on the default 200-knot dial', () => {
    expect(niceTickInterval(200, 10)).toBe(20);
  });

  it('picks 1, 2 or 5 times a power of ten', () => {
    for (const range of [3, 17, 200, 4321, 99999, 1e9]) {
      const step = niceTickInterval(range, 10);
      const mantissa = step / 10 ** Math.floor(Math.log10(step));
      expect([1, 2, 5, 10]).toContain(Math.round(mantissa));
    }
  });

  it('never exceeds the requested tick count, at any scale', () => {
    for (const range of [1, 7, 200, 5000, 100000, 2e6, 1e9]) {
      expect(range / niceTickInterval(range, 10)).toBeLessThanOrEqual(10);
    }
  });

  it('returns a positive interval for degenerate ranges', () => {
    expect(niceTickInterval(0, 10)).toBe(1);
    expect(niceTickInterval(-5, 10)).toBe(1);
    expect(niceTickInterval(NaN, 10)).toBe(1);
    expect(niceTickInterval(Infinity, 10)).toBe(1);
  });

  it('falls back to the whole range when maxTicks is unusable', () => {
    expect(niceTickInterval(200, 0)).toBe(200);
    expect(niceTickInterval(200, NaN)).toBe(200);
  });
});

describe('clampToRange', () => {
  it('leaves a value already inside the range alone', () => {
    expect(clampToRange(40, 0, 100)).toBe(40);
  });

  it('holds a value to each end', () => {
    expect(clampToRange(140, 0, 100)).toBe(100);
    expect(clampToRange(-40, 0, 100)).toBe(0);
  });

  it('falls to the floor for what Math.min and Math.max let through', () => {
    expect(clampToRange(NaN, 0, 100)).toBe(0);
    expect(clampToRange(Number.NaN, 5, 100)).toBe(5);
    expect(clampToRange(Infinity, 0, 100)).toBe(100);
    expect(clampToRange(-Infinity, 0, 100)).toBe(0);
    expect(clampToRange(undefined as unknown as number, 0, 100)).toBe(0);
  });

  it('is what Math.max(min, Math.min(max, value)) is not', () => {
    expect(Math.max(0, Math.min(100, NaN))).toBeNaN();
    expect(clampToRange(NaN, 0, 100)).not.toBeNaN();
  });
});
