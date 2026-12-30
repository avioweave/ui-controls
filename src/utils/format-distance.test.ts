// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { formatDistance } from './format-distance.ts';

describe('formatDistance', () => {
  it('keeps short distances in metres', () => {
    expect(formatDistance(750)).toBe('750 m');
  });

  it('switches to kilometres for longer distances', () => {
    expect(formatDistance(12_345)).toBe('12.35 km');
    expect(formatDistance(4_379_000_000)).toBe('4,379,000 km');
  });

  it('reports non-finite distances as unavailable', () => {
    expect(formatDistance(Number.POSITIVE_INFINITY)).toBe('n/a');
    expect(formatDistance(Number.NaN)).toBe('n/a');
  });
});

describe('format-distance locale', () => {
  it('formats for the locale it is given', () => {
    expect(formatDistance(1234.5, 'de-DE')).toBe('1,23 km');
  });
});
