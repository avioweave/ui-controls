/**
 * Which way the inline axis runs for a control.
 *
 * The CSS half of this package already flips: `check:logical-properties` gates
 * the inline-axis properties, the strips position their indicators with
 * `insetInlineStart`, and `configureDocumentLocale` sets `dir="rtl"` for eight
 * languages. The keyboard half did not, so `ArrowRight` walked a mirrored tab
 * strip backwards (#336).
 *
 * Read from the element, not from `documentElement`. A `dir` on a subtree is
 * exactly how an embedded control ends up running the other way from the page
 * around it, and that subtree is the one the user is looking at.
 *
 * `getComputedStyle` rather than `closest('[dir]')` because `direction` is a
 * CSS property: a stylesheet can set it, and `dir="auto"` resolves from the
 * content rather than from the attribute's own text.
 */
export function isInlineReversed(element: Element | null | undefined) {
  if (element === null || element === undefined) return false;
  if (typeof window === 'undefined') return false;

  return window.getComputedStyle(element).direction === 'rtl';
}

/**
 * `step` for a press on the inline axis: `+1` towards the inline end, `-1`
 * towards the inline start, `0` for a key that is not on the inline axis.
 *
 * Callers decide what a step means - the next tab, the next grid column, one
 * `stepMs` of a scrub - but not which way it points, because that answer is
 * the same for all of them and was wrong in all of them.
 */
export function inlineKeyStep(
  key: string,
  element: Element | null | undefined
) {
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return 0;

  const towardsEnd = key === 'ArrowRight' ? 1 : -1;

  return isInlineReversed(element) ? -towardsEnd : towardsEnd;
}
