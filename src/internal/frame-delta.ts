/**
 * How long the loops in this package will believe a frame was.
 *
 * `requestAnimationFrame` stops entirely while the tab is hidden, so the first
 * frame after it comes back carries the whole absence in one timestamp gap. A
 * long task, a breakpoint or a slow route transition does the same on a
 * smaller scale. A loop that multiplies that gap by a speed moves a minute of
 * travel in one step, which is not motion anyone saw.
 *
 * A hundred milliseconds is six frames at 60Hz - longer than any frame a
 * person watched go by, short enough that a stall becomes a pause rather than
 * a jump.
 */
export const MAX_FRAME_MS = 100;

/**
 * Seconds between two frame timestamps, bounded at both ends.
 *
 * The lower bound is not paranoia: a timestamp can arrive out of order across
 * a resume, and a negative delta would run the animation backwards.
 */
export function frameDeltaSeconds(now: number, since: number) {
  return Math.min(Math.max(0, now - since), MAX_FRAME_MS) / 1000;
}
