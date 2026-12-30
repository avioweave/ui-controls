// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { MAX_FRAME_MS, frameDeltaSeconds } from './frame-delta.ts';

describe('frameDeltaSeconds', () => {
  it('reports an ordinary frame in seconds', () => {
    expect(frameDeltaSeconds(1016, 1000)).toBeCloseTo(0.016, 6);
  });

  it('bounds a frame the tab spent hidden', () => {
    expect(frameDeltaSeconds(31000, 1000)).toBe(MAX_FRAME_MS / 1000);
  });

  it('bounds a frame exactly at the limit without clipping it', () => {
    expect(frameDeltaSeconds(1000 + MAX_FRAME_MS, 1000)).toBe(
      MAX_FRAME_MS / 1000
    );
    expect(frameDeltaSeconds(1000 + MAX_FRAME_MS - 1, 1000)).toBe(
      (MAX_FRAME_MS - 1) / 1000
    );
  });

  it('never runs backwards when a timestamp arrives out of order', () => {
    expect(frameDeltaSeconds(900, 1000)).toBe(0);
  });
});
