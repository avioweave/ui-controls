// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  CUE_PRESS,
  CUE_TOGGLE_ON,
  CUE_TOGGLE_OFF,
  CUE_SLIDE,
  CUE_EXPAND,
  CUE_COLLAPSE,
  CUE_NAVIGATE,
  CUE_OPEN,
  CUE_CLOSE,
  CUE_SEARCH,
  CUE_CLEAR,
} from './audio-cue-names.ts';

describe('audio cue name constants', () => {
  it('exports all cue names under the ui channel', () => {
    const cues = [
      CUE_PRESS,
      CUE_TOGGLE_ON,
      CUE_TOGGLE_OFF,
      CUE_SLIDE,
      CUE_EXPAND,
      CUE_COLLAPSE,
      CUE_NAVIGATE,
      CUE_OPEN,
      CUE_CLOSE,
      CUE_SEARCH,
      CUE_CLEAR,
    ];

    for (const cue of cues) {
      expect(cue).toMatch(/^ui\./);
    }
  });

  it('has unique values', () => {
    const cues = [
      CUE_PRESS,
      CUE_TOGGLE_ON,
      CUE_TOGGLE_OFF,
      CUE_SLIDE,
      CUE_EXPAND,
      CUE_COLLAPSE,
      CUE_NAVIGATE,
      CUE_OPEN,
      CUE_CLOSE,
      CUE_SEARCH,
      CUE_CLEAR,
    ];

    expect(new Set(cues).size).toBe(cues.length);
  });
});
