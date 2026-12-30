// @vitest-environment node
import { describe, expect, it } from 'vitest';
import * as display from './index.ts';

describe('display barrel', () => {
  it.each([
    'AirspeedIndicator',
    'Altimeter',
    'AttitudeIndicator',
    'HeadingIndicator',
    'TurnCoordinator',
    'VerticalSpeedIndicator',
  ])('exports %s', (name) => {
    expect(display).toHaveProperty(name);
    expect(typeof (display as Record<string, unknown>)[name]).toBe('function');
  });
});
