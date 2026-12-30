export function clampFinite(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

/**
 * `value` held inside `[min, max]`, with a non-finite value falling to `min`.
 *
 * `Math.max(min, Math.min(max, value))` is the spelling this replaces, and it
 * is not a clamp: both functions return `NaN` for a `NaN` argument, so the one
 * value a meter most needs to survive goes straight through. What comes out
 * reaches the DOM as `aria-valuenow="NaN"` and as `width: NaN%`, which is
 * invalid - so the declaration is dropped and the fill falls back to
 * `width: auto`, the full width of its track. A bar that does not know its
 * value draws as a full one.
 *
 * The floor is the fallback rather than zero because a range does not have to
 * start at zero, and a vertical speed that fails to a climb is worse than one
 * that fails to the bottom of its own scale.
 *
 * Only `NaN` and a non-number fall to the floor. An infinity is a value the
 * caller can read - it is above the top of the scale, and `Math.min` already
 * says so. Sending it to the floor would turn "more than the bar can show"
 * into "none", which is the wrong end.
 */
export function clampToRange(value: number, min: number, max: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/**
 * Pick a "nice" tick interval (1, 2 or 5 times a power of ten) that divides
 * `range` into no more than `maxTicks` steps.
 *
 * Gauge faces have a fixed physical size, so the tick *count* has to stay
 * bounded no matter how large the scale is. Choosing the interval from the
 * range keeps the label values readable at any scale and keeps the rendered
 * node count constant.
 */
export function niceTickInterval(range: number, maxTicks: number): number {
  if (!Number.isFinite(range) || range <= 0) return 1;
  if (!Number.isFinite(maxTicks) || maxTicks < 1) return range;

  const rough = range / maxTicks;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  for (const multiplier of [1, 2, 5]) {
    const candidate = multiplier * magnitude;
    if (range / candidate <= maxTicks) return candidate;
  }
  return 10 * magnitude;
}
