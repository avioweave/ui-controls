// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { normalizeBoundedInteger } from './number.ts';

describe('normalizeBoundedInteger', () => {
  it('normalizes finite numbers into the requested integer bounds', () => {
    expect(normalizeBoundedInteger(12.9, 0, 0, 10)).toBe(10);
    expect(normalizeBoundedInteger(-2.2, 0, 0, 10)).toBe(0);
    expect(normalizeBoundedInteger(4.8, 0, 0, 10)).toBe(4);
  });

  it('falls back when the input is not finite', () => {
    expect(normalizeBoundedInteger(Number.NaN, 7, 0, 10)).toBe(7);
  });
});
