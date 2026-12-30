import { clampFinite, polarToCartesian } from '../internal/gauge-math.ts';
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

export type VerticalSpeedIndicatorProps = {
  /** Vertical speed in feet per minute. Positive is climb, negative is descent. Non-finite clamps to 0. */
  fpm: number;
  /** Maximum displayed value in fpm (both directions). Default 2000. */
  maxFpm?: number;
  /** Unit label on the face. Default 'FT/MIN'. */
  unit?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

function fpmToAngle(fpm: number, maxFpm: number): number {
  const clamped = Math.max(-maxFpm, Math.min(maxFpm, fpm));
  const fraction = clamped / maxFpm;
  return fraction * 150;
}

export function VerticalSpeedIndicator(props: VerticalSpeedIndicatorProps) {
  const maxFpm = Math.max(1, clampFinite(props.maxFpm ?? 2000, 2000));
  const fpm = clampFinite(props.fpm, 0);
  const clampedFpm = Math.max(-maxFpm, Math.min(maxFpm, fpm));
  const unit = props.unit ?? 'FT/MIN';
  const disabled = props.disabled === true;

  const needleAngle = fpmToAngle(clampedFpm, maxFpm);

  /**
   * The reading, which is not `clampedFpm`.
   *
   * The clamp exists so the needle stays on the glass - `fpmToAngle` applies
   * it again internally, so the binding is not even load-bearing for the
   * geometry. `maxFpm` is a face this component picked when the caller did
   * not, so a rate beyond it is a real climb or descent, not a bad prop, and
   * it is the one a pilot most needs said out loud.
   */
  const realReading = `${fpm > 0 ? '+' : ''}${Math.round(fpm)} feet per minute`;

  // The default label already carried the truth; `aria-valuetext` is what
  // makes it survive a caller who supplies `ariaLabel`.
  const label = props.ariaLabel ?? `Vertical speed ${realReading}`;

  const divisions = maxFpm <= 1000 ? 5 : maxFpm <= 2000 ? 4 : 5;
  const majorStep = maxFpm / divisions;

  const ticks: { angle: number; major: boolean; label?: string }[] = [];
  ticks.push({ angle: 0, major: true, label: '0' });
  for (let i = 1; i <= divisions; i++) {
    const val = i * majorStep;
    const displayVal = val >= 1000 ? String(val / 1000) : String(val);
    ticks.push({
      angle: fpmToAngle(val, maxFpm),
      major: true,
      label: displayVal,
    });
    ticks.push({
      angle: fpmToAngle(-val, maxFpm),
      major: true,
      label: displayVal,
    });
    if (i < divisions) {
      const halfStep = majorStep / 2;
      ticks.push({
        angle: fpmToAngle(val - halfStep, maxFpm),
        major: false,
      });
      ticks.push({
        angle: fpmToAngle(-(val - halfStep), maxFpm),
        major: false,
      });
    }
  }

  const tip = polarToCartesian(CENTER, CENTER, RADIUS - 6, needleAngle);
  const tail = polarToCartesian(CENTER, CENTER, 8, needleAngle + 180);
  const left = polarToCartesian(CENTER, CENTER, 2.5, needleAngle - 90);
  const right = polarToCartesian(CENTER, CENTER, 2.5, needleAngle + 90);
  const needlePath = `M${tip.x},${tip.y} L${left.x},${left.y} L${tail.x},${tail.y} L${right.x},${right.y} Z`;

  return (
    <div
      className={joinClassNames(
        'kglab-vsi',
        disabled ? 'kglab-vsi--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-vsi"
      role="meter"
      aria-label={label}
      aria-valuenow={Math.round(clampedFpm)}
      aria-valuemin={-maxFpm}
      aria-valuemax={maxFpm}
      aria-valuetext={realReading}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="kglab-vsi-dial"
        aria-hidden="true"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS + 4}
          className="kglab-vsi-bezel"
        />
        <circle cx={CENTER} cy={CENTER} r={RADIUS} className="kglab-vsi-face" />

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
            <g key={`${tick.angle}-${tick.label ?? ''}`}>
              <line
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                className={
                  tick.major ? 'kglab-vsi-tick-major' : 'kglab-vsi-tick-minor'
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
                  className="kglab-vsi-tick-label"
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
          className="kglab-vsi-unit"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {unit}
        </text>

        <text
          x={CENTER}
          y={CENTER - 20}
          className="kglab-vsi-up-label"
          textAnchor="middle"
          dominantBaseline="central"
        >
          UP
        </text>
        <text
          x={CENTER}
          y={CENTER + 44}
          className="kglab-vsi-down-label"
          textAnchor="middle"
          dominantBaseline="central"
        >
          DN
        </text>

        <path
          d={needlePath}
          className="kglab-vsi-needle"
          data-testid="kglab-vsi-needle"
        />
        <circle cx={CENTER} cy={CENTER} r={5} className="kglab-vsi-hub" />
      </svg>
    </div>
  );
}
