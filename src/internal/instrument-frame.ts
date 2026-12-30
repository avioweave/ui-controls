/**
 * The one square the six flight instruments are drawn on.
 *
 * `src/display/` renders six dials — altimeter, airspeed, attitude, heading,
 * turn coordinator, VSI — and every one of them is a `viewBox="0 0 200 200"`.
 * Until this module existed each declared its own `SIZE`/`CENTER`/`RADIUS`,
 * and the four with a tick ring declared the same four tick radii again:
 * thirty-four declarations for the seven numbers below.
 *
 * That agreement is load-bearing rather than tidy. Everything the instruments
 * size in SVG user units — `--kglab-instrument-stroke-*`, the arc width, the
 * `font-size` values `check:type-tokens` exempts because they are user-space —
 * means one thing on a 200-unit frame and something else on any other. A
 * `stroke-width` of `1.5` is 0.75% of a 200-unit dial and 1.5% of a 100-unit
 * one. `check:instrument-stroke-tokens` says so in its own header and scopes
 * itself to one file on the strength of it.
 *
 * So the frame is defined once here and checked by `check:instrument-frame`,
 * rather than repeated six times and asserted in a comment.
 *
 * Not on the published surface: `src/internal/` has no barrel, so consumers
 * cannot pin these and we stay free to retune the face.
 */

/** The viewBox is `0 0 SIZE SIZE`. Square, because a dial is round. */
export const INSTRUMENT_SIZE = 200;

/** Where every needle is pinned and every ring is centred. */
export const INSTRUMENT_CENTER = INSTRUMENT_SIZE / 2;

/**
 * The dial face. Smaller than `INSTRUMENT_CENTER` so the bezel, the glow and
 * the focus ring have somewhere to be — `check:instrument-frame` holds that
 * gap open.
 */
export const INSTRUMENT_RADIUS = 85;

/** Ticks hang inward from the face, so this is where they start. */
export const TICK_OUTER = INSTRUMENT_RADIUS;

/** A minor tick is the short one: it reaches 8 units in. */
export const TICK_MINOR_INNER = INSTRUMENT_RADIUS - 8;

/** A major tick reaches 14, so it reads as the longer of the two. */
export const TICK_MAJOR_INNER = INSTRUMENT_RADIUS - 14;

/**
 * Labels sit inside the ticks rather than on them, which is why this is the
 * innermost of the four and why the ordering matters enough to check.
 */
export const LABEL_RADIUS = INSTRUMENT_RADIUS - 26;
