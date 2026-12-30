// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { inlineStartOffset } from './inline-start-offset.ts';

describe('inlineStartOffset', () => {
  const container = { left: 100, right: 400 };

  it('measures from the left in ltr', () => {
    expect(
      inlineStartOffset(container, { left: 180, right: 280 }, 20, false)
    ).toBe(100);
  });

  it('measures from the right in rtl', () => {
    expect(
      inlineStartOffset(container, { left: 200, right: 300 }, -20, true)
    ).toBe(120);
  });

  it('does not move as the container scrolls in rtl', () => {
    // A single point cannot distinguish the two signs; scroll invariance can.
    // Same item, two scroll positions: the browser reports rects that have
    // moved, and the inline-start offset must not.
    const scrolled = { left: 50, right: 350 };

    expect(
      inlineStartOffset(scrolled, { left: 270, right: 350 }, 0, true)
    ).toBe(inlineStartOffset(scrolled, { left: 470, right: 550 }, -200, true));
  });

  it('does not move as the container scrolls in ltr', () => {
    const scrolled = { left: 50, right: 350 };

    expect(
      inlineStartOffset(scrolled, { left: 130, right: 210 }, 0, false)
    ).toBe(inlineStartOffset(scrolled, { left: -70, right: 10 }, 200, false));
  });
});
