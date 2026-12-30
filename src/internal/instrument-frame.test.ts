// @vitest-environment node
import { describe, expect, it } from 'vitest';

import {
  INSTRUMENT_CENTER,
  INSTRUMENT_RADIUS,
  INSTRUMENT_SIZE,
  LABEL_RADIUS,
  TICK_MAJOR_INNER,
  TICK_MINOR_INNER,
  TICK_OUTER,
} from './instrument-frame.ts';

describe('instrument frame', () => {
  it('is the 200-unit square the stroke ladder is calibrated against', () => {
    // check-instrument-stroke-tokens.mjs scopes itself to display.css on the
    // strength of this number. If it moves, that scale means something else.
    expect(INSTRUMENT_SIZE).toBe(200);
    expect(INSTRUMENT_CENTER).toBe(INSTRUMENT_SIZE / 2);
  });

  it('leaves room outside the face for the bezel and the focus ring', () => {
    expect(INSTRUMENT_RADIUS).toBeLessThan(INSTRUMENT_CENTER);
  });

  it('orders the tick ring inward from the face', () => {
    expect(TICK_OUTER).toBe(INSTRUMENT_RADIUS);
    expect(TICK_MINOR_INNER).toBeLessThan(TICK_OUTER);
    expect(TICK_MAJOR_INNER).toBeLessThan(TICK_MINOR_INNER);
    expect(LABEL_RADIUS).toBeLessThan(TICK_MAJOR_INNER);
    expect(LABEL_RADIUS).toBeGreaterThan(0);
  });
});
