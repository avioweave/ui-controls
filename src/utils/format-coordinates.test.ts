// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  formatCoordinate,
  formatCoordinateLabel,
  formatCoordinatePair,
} from './format-coordinates.ts';

describe('format-coordinates', () => {
  it('formats coordinates and coordinate labels', () => {
    expect(formatCoordinate(47.62051)).toBe('47.6205');
    expect(formatCoordinateLabel('Latitude', 47.62051)).toBe(
      'Latitude 47.6205'
    );
  });

  it('formats coordinate pairs', () => {
    expect(
      formatCoordinatePair({
        latitude: 47.62051,
        longitude: -122.34928,
      })
    ).toBe('47.6205, -122.3493');
  });
});
