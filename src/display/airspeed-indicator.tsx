import {
  clampFinite,
  niceTickInterval,
  polarToCartesian,
} from '../internal/gauge-math.ts';
import {
  INSTRUMENT_CENTER as CENTER,
  INSTRUMENT_RADIUS as RADIUS,
  INSTRUMENT_SIZE as SIZE,
  LABEL_RADIUS,
  TICK_MAJOR_INNER,
  TICK_MINOR_INNER,
  TICK_OUTER,
} from '../internal/instrument-frame.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './display.css';

export type AirspeedRange = {
  /** Lower bound in knots. */
  min: number;
  /** Upper bound in knots. */
  max: number;
  /** Visual band: green (normal), white (flap), yellow (caution), red-line (never-exceed). */
  band: 'green' | 'white' | 'yellow' | 'red';
};

export type AirspeedIndicatorProps = {
  /** Current airspeed in knots. Non-finite values clamp to 0. */
  speedKnots: number;
  /** Maximum speed on the dial. Default 200. */
  maxSpeed?: number;
  /** Operating-range arcs drawn on the face. */
  ranges?: readonly AirspeedRange[];
  /** Unit label on the face. Default 'KNOTS'. */
  unit?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

const ARC_RADIUS = RADIUS - 4;

/**
 * Upper bound on major ticks. The dial is a fixed 200 units across, so the
 * tick count has to stay bounded regardless of `maxSpeed`. 16 is the largest
 * value that leaves the familiar steps on the common scales unchanged
 * (10 kt at 100, 20 kt at 200 and 300).
 */
const MAX_MAJOR_TICKS = 16;

const START_ANGLE = 30;
const END_ANGLE = 330;
const SWEEP = END_ANGLE - START_ANGLE;

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

/**
 * Split a major interval into minor ticks that land on round numbers:
 * a 10 splits into 2s, a 20 into 5s, a 50 into 10s.
 */
function minorDivisionsFor(majorInterval: number): number {
  const mantissa = Math.round(
    majorInterval / 10 ** Math.floor(Math.log10(majorInterval))
  );
  return mantissa === 2 ? 4 : 5;
}

/**
 * Tick values are derived by multiplication, so a fractional interval can carry
 * binary-float noise into the label (0.30000000000000004). Round to the digits
 * the interval actually needs.
 */
function formatTickLabel(value: number): string {
  return String(Number(value.toPrecision(12)));
}

function speedToAngle(speed: number, maxSpeed: number): number {
  const fraction = Math.max(0, Math.min(1, speed / maxSpeed));
  return START_ANGLE + fraction * SWEEP;
}

const DEFAULT_RANGES: readonly AirspeedRange[] = [
  { min: 0, max: 40, band: 'white' },
  { min: 40, max: 130, band: 'green' },
  { min: 130, max: 165, band: 'yellow' },
  { min: 165, max: 200, band: 'red' },
];

export function AirspeedIndicator(props: AirspeedIndicatorProps) {
  const maxSpeed = Math.max(1, clampFinite(props.maxSpeed ?? 200, 200));

  /**
   * The two bounds are not the same kind of bound.
   *
   * Zero is the value's own domain - an airspeed below it is a bad prop - so
   * the floor stays part of the reading. `maxSpeed` is a face this component
   * picked when the caller did not, and it is handed to `speedToAngle` so the
   * needle stays on the glass. Overspeed is the condition the red arc exists
   * to warn about, so the ceiling bounds the needle and nothing else.
   */
  const knots = Math.max(0, clampFinite(props.speedKnots, 0));
  const speed = Math.min(maxSpeed, knots);
  const unit = props.unit ?? 'KNOTS';
  const disabled = props.disabled === true;
  const ranges = props.ranges ?? DEFAULT_RANGES;

  const needleAngle = speedToAngle(speed, maxSpeed);

  const realReading = `${Math.round(knots)} ${unit.toLowerCase()}`;

  const label = props.ariaLabel ?? `Airspeed, ${realReading}`;

  const majorInterval = niceTickInterval(maxSpeed, MAX_MAJOR_TICKS);
  const minorDivisions = minorDivisionsFor(majorInterval);

  const ticks: { angle: number; major: boolean; label?: string }[] = [];
  const majorCount = Math.floor(maxSpeed / majorInterval);
  const minorStep = majorInterval / minorDivisions;

  for (let i = 0; i <= majorCount; i++) {
    const value = i * majorInterval;
    ticks.push({
      angle: speedToAngle(value, maxSpeed),
      major: true,
      label: formatTickLabel(value),
    });
    for (let j = 1; j < minorDivisions; j++) {
      const minorValue = value + j * minorStep;
      if (minorValue < maxSpeed) {
        ticks.push({ angle: speedToAngle(minorValue, maxSpeed), major: false });
      }
    }
  }

  const tip = polarToCartesian(CENTER, CENTER, RADIUS - 6, needleAngle);
  const tail = polarToCartesian(CENTER, CENTER, 8, needleAngle + 180);
  const left = polarToCartesian(CENTER, CENTER, 3, needleAngle - 90);
  const right = polarToCartesian(CENTER, CENTER, 3, needleAngle + 90);
  const needlePath = `M${tip.x},${tip.y} L${left.x},${left.y} L${tail.x},${tail.y} L${right.x},${right.y} Z`;

  return (
    <div
      className={joinClassNames(
        'kglab-airspeed',
        disabled ? 'kglab-airspeed--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-airspeed"
      role="meter"
      aria-label={label}
      aria-valuenow={Math.round(speed)}
      aria-valuemin={0}
      aria-valuemax={maxSpeed}
      aria-valuetext={realReading}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="kglab-airspeed-dial"
        aria-hidden="true"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS + 4}
          className="kglab-airspeed-bezel"
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          className="kglab-airspeed-face"
        />

        {ranges.map((range) => {
          const startA = speedToAngle(Math.max(0, range.min), maxSpeed);
          const endA = speedToAngle(Math.min(maxSpeed, range.max), maxSpeed);
          if (endA <= startA) return null;
          return (
            <path
              key={`${range.band}-${range.min}`}
              d={describeArc(CENTER, CENTER, ARC_RADIUS, startA, endA)}
              className={`kglab-airspeed-arc kglab-airspeed-arc--${range.band}`}
            />
          );
        })}

        {ticks.map((tick) => {
          const outer = polarToCartesian(
            CENTER,
            CENTER,
            TICK_OUTER,
            tick.angle
          );
          const inner = polarToCartesian(
            CENTER,
            CENTER,
            tick.major ? TICK_MAJOR_INNER : TICK_MINOR_INNER,
            tick.angle
          );
          return (
            <g key={tick.angle}>
              <line
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                className={
                  tick.major
                    ? 'kglab-airspeed-tick-major'
                    : 'kglab-airspeed-tick-minor'
                }
              />
              {tick.label !== undefined ? (
                <text
                  {...polarToCartesian(
                    CENTER,
                    CENTER,
                    LABEL_RADIUS,
                    tick.angle
                  )}
                  className="kglab-airspeed-tick-label"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {tick.label}
                </text>
              ) : null}
            </g>
          );
        })}

        <text
          x={CENTER}
          y={CENTER + 28}
          className="kglab-airspeed-unit"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {unit}
        </text>

        <path
          d={needlePath}
          className="kglab-airspeed-needle"
          data-testid="kglab-airspeed-needle"
        />
        <circle cx={CENTER} cy={CENTER} r={5} className="kglab-airspeed-hub" />
      </svg>
    </div>
  );
}
