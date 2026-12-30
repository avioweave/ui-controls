// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { hasCommandModifier } from './keyboard-modifiers.ts';

const press = (
  mods: Partial<
    Record<'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey', boolean>
  > = {}
) => ({
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...mods,
});

describe('hasCommandModifier', () => {
  it('is false for a bare press', () => {
    expect(hasCommandModifier(press())).toBe(false);
  });

  it.each(['ctrlKey', 'metaKey', 'altKey'] as const)(
    'is true for %s, which means the press was aimed past the control',
    (modifier) => {
      expect(hasCommandModifier(press({ [modifier]: true }))).toBe(true);
    }
  );

  /**
   * Shift is ours. A dialog's focus trap exists to handle `Shift+Tab`,
   * `MovableWindow` reads `shiftKey` for its coarse nudge, and `?` cannot be
   * keybound without it - treating Shift as somebody else's would break all
   * three, so this is the assertion that stops it being added later.
   */
  it('is false for Shift alone', () => {
    expect(hasCommandModifier(press({ shiftKey: true }))).toBe(false);
  });

  it('is true when Shift is held with a command modifier', () => {
    expect(hasCommandModifier(press({ shiftKey: true, ctrlKey: true }))).toBe(
      true
    );
  });
});
