export type InlineOffsetRect = Pick<DOMRect, 'left' | 'right'>;

/**
 * Returns the item's offset from the container's inline start edge.
 *
 * The scroll correction is always "how far the container is scrolled towards
 * the inline end". In LTR that is `scrollLeft` directly. In RTL, browsers
 * report `scrollLeft` in `[-max, 0]` with `0` at the initial (rightmost)
 * position, so the same quantity is `-scrollLeft`. Measuring from the right
 * edge does not flip this a second time: in RTL the right edge already *is*
 * the inline origin.
 */
export function inlineStartOffset(
  container: InlineOffsetRect,
  item: InlineOffsetRect,
  scrollLeft: number,
  reversed: boolean
) {
  const offset = reversed
    ? container.right - item.right
    : item.left - container.left;

  return offset + (reversed ? -scrollLeft : scrollLeft);
}
