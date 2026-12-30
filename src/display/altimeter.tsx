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
import type { FormatLocale } from '../internal/format-locale.ts';
import { formatCount } from '../utils/format-number.ts';

export type AltimeterProps = {
  /** Current altitude in feet. Non-finite values clamp to 0. */
  altitudeFt: number;
  /**
   * Full-scale altitude for `aria-valuemax`. Default 20000.
   * The dial's 10-turn face repeats every 10 000 ft; a 20 000 ft default
   * covers two full rotations, which is a common GA ceiling.
   * Values below 1 are clamped to 1.
   */
  maxAltitudeFt?: number;
  /** Barometric pressure in inches of mercury for the Kollsman window. Default 29.92. */
  pressureInHg?: number;
  /** Unit label below the readout. Default 'FT'. */
  unit?: string;
  disabled?: boolean;
  ariaLabel?: string;
  /** Locale for the digital readout. Omit to follow the browser. */
  locale?: FormatLocale;
  className?: string;
};

export function Altimeter(props: AltimeterProps) {
  const altitude = clampFinite(props.altitudeFt, 0);
  const maxAltitude = Math.max(
    1,
    clampFinite(props.maxAltitudeFt ?? 20000, 20000)
  );
  const pressure = clampFinite(props.pressureInHg ?? 29.92, 29.92);
  const unit = props.unit ?? 'FT';
  const disabled = props.disabled === true;

  const hundredsAngle = ((altitude % 1000) / 1000) * 360;
  const thousandsAngle = ((altitude % 10000) / 10000) * 360;
  const tenThousandsAngle = ((altitude % 100000) / 100000) * 360;

  const meterValue = Math.round(Math.max(0, Math.min(maxAltitude, altitude)));
  const realReading = `${formatCount(Math.round(altitude), props.locale)} ${unit}`;

  const label =
    props.ariaLabel ?? `Altimeter, ${realReading}, ${pressure.toFixed(2)} inHg`;

  const ticks: {
    angle: number;
    major: boolean;
    label?: string;
  }[] = [];

  for (let i = 0; i < 10; i++) {
    const angle = i * 36;
    ticks.push({ angle, major: true, label: String(i) });
    for (let j = 1; j < 5; j++) {
      ticks.push({ angle: angle + j * (36 / 5), major: false });
    }
  }

  const needlePath = (length: number, width: number, angle: number) => {
    const tip = polarToCartesian(CENTER, CENTER, length, angle);
    const tail = polarToCartesian(CENTER, CENTER, 8, angle + 180);
    const leftBase = polarToCartesian(CENTER, CENTER, width, angle - 90);
    const rightBase = polarToCartesian(CENTER, CENTER, width, angle + 90);
    return `M${tip.x},${tip.y} L${leftBase.x},${leftBase.y} L${tail.x},${tail.y} L${rightBase.x},${rightBase.y} Z`;
  };

  return (
    <div
      className={joinClassNames(
        'kglab-altimeter',
        disabled ? 'kglab-altimeter--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-altimeter"
      role="meter"
      aria-label={label}
      aria-valuenow={meterValue}
      aria-valuemin={0}
      aria-valuemax={maxAltitude}
      aria-valuetext={realReading}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="kglab-altimeter-dial"
        aria-hidden="true"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS + 4}
          className="kglab-altimeter-bezel"
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          className="kglab-altimeter-face"
        />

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
                    ? 'kglab-altimeter-tick-major'
                    : 'kglab-altimeter-tick-minor'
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
                  className="kglab-altimeter-tick-label"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {tick.label}
                </text>
              ) : null}
            </g>
          );
        })}

        <rect
          x={CENTER + 22}
          y={CENTER - 8}
          width={34}
          height={16}
          rx={2}
          className="kglab-altimeter-kollsman-bg"
        />
        <text
          x={CENTER + 39}
          y={CENTER}
          className="kglab-altimeter-kollsman"
          textAnchor="middle"
          dominantBaseline="central"
          data-testid="kglab-altimeter-kollsman"
        >
          {pressure.toFixed(2)}
        </text>

        <text
          x={CENTER}
          y={CENTER + 30}
          className="kglab-altimeter-unit"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {unit}
        </text>

        <path
          d={needlePath(RADIUS - 30, 3, tenThousandsAngle)}
          className="kglab-altimeter-needle kglab-altimeter-needle--ten-thousands"
          data-testid="kglab-altimeter-needle-ten-thousands"
        />

        <path
          d={needlePath(RADIUS - 18, 4, thousandsAngle)}
          className="kglab-altimeter-needle kglab-altimeter-needle--thousands"
          data-testid="kglab-altimeter-needle-thousands"
        />

        <path
          d={needlePath(RADIUS - 6, 2.5, hundredsAngle)}
          className="kglab-altimeter-needle kglab-altimeter-needle--hundreds"
          data-testid="kglab-altimeter-needle-hundreds"
        />

        <circle cx={CENTER} cy={CENTER} r={5} className="kglab-altimeter-hub" />
      </svg>
    </div>
  );
}
