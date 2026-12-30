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

export type HeadingIndicatorProps = {
  /** Current heading in degrees (0–360, 0 is north). Non-finite clamps to 0. */
  headingDeg: number;
  /** Heading-bug position in degrees, shown as a marker. */
  bugDeg?: number;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

const CARDINALS: Record<number, string> = {
  0: 'N',
  90: 'E',
  180: 'S',
  270: 'W',
};

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function HeadingIndicator(props: HeadingIndicatorProps) {
  const heading = normalizeDeg(clampFinite(props.headingDeg, 0));
  const disabled = props.disabled === true;
  const hasBug = props.bugDeg !== undefined && Number.isFinite(props.bugDeg);
  const bugAngle = hasBug ? normalizeDeg(props.bugDeg!) : 0;

  const label =
    props.ariaLabel ??
    `Heading ${Math.round(heading)}°${hasBug ? `, bug ${Math.round(bugAngle)}°` : ''}`;

  const ticks: {
    deg: number;
    major: boolean;
    label?: string;
  }[] = [];

  for (let d = 0; d < 360; d += 10) {
    const cardinal = CARDINALS[d];
    const labelText = cardinal ?? (d % 30 === 0 ? String(d / 10) : null);
    const tick: { deg: number; major: boolean; label?: string } = {
      deg: d,
      major: d % 30 === 0,
    };
    if (labelText !== null) tick.label = labelText;
    ticks.push(tick);
    ticks.push({ deg: d + 5, major: false });
  }

  return (
    <div
      className={joinClassNames(
        'kglab-heading',
        disabled ? 'kglab-heading--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-heading"
      role="meter"
      aria-label={label}
      aria-valuenow={Math.round(heading)}
      aria-valuemin={0}
      aria-valuemax={360}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="kglab-heading-dial"
        aria-hidden="true"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS + 4}
          className="kglab-heading-bezel"
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          className="kglab-heading-face"
        />

        <g transform={`rotate(${-heading}, ${CENTER}, ${CENTER})`}>
          {ticks.map((tick) => {
            const outer = polarToCartesian(
              CENTER,
              CENTER,
              TICK_OUTER,
              tick.deg
            );
            const inner = polarToCartesian(
              CENTER,
              CENTER,
              tick.major ? TICK_MAJOR_INNER : TICK_MINOR_INNER,
              tick.deg
            );
            return (
              <g key={tick.deg}>
                <line
                  x1={outer.x}
                  y1={outer.y}
                  x2={inner.x}
                  y2={inner.y}
                  className={
                    tick.major
                      ? 'kglab-heading-tick-major'
                      : 'kglab-heading-tick-minor'
                  }
                />
                {tick.label !== undefined ? (
                  <text
                    {...polarToCartesian(
                      CENTER,
                      CENTER,
                      LABEL_RADIUS,
                      tick.deg
                    )}
                    className={
                      CARDINALS[tick.deg] !== undefined
                        ? 'kglab-heading-cardinal'
                        : 'kglab-heading-tick-label'
                    }
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {tick.label}
                  </text>
                ) : null}
              </g>
            );
          })}

          {hasBug ? (
            <polygon
              points={(() => {
                const p = polarToCartesian(
                  CENTER,
                  CENTER,
                  RADIUS - 1,
                  bugAngle
                );
                const rad = ((bugAngle - 90) * Math.PI) / 180;
                const dx = 5 * Math.cos(rad + Math.PI / 2);
                const dy = 5 * Math.sin(rad + Math.PI / 2);
                const p2 = polarToCartesian(
                  CENTER,
                  CENTER,
                  RADIUS - 10,
                  bugAngle
                );
                return `${p.x - dx},${p.y - dy} ${p2.x},${p2.y} ${p.x + dx},${p.y + dy}`;
              })()}
              className="kglab-heading-bug"
              data-testid="kglab-heading-bug"
            />
          ) : null}
        </g>

        <polygon
          points={`${CENTER},${CENTER - RADIUS + 2} ${CENTER - 6},${CENTER - RADIUS + 14} ${CENTER + 6},${CENTER - RADIUS + 14}`}
          className="kglab-heading-lubber"
        />

        <line
          x1={CENTER}
          y1={CENTER - 10}
          x2={CENTER}
          y2={CENTER + 10}
          className="kglab-heading-crosshair"
        />
        <line
          x1={CENTER - 10}
          y1={CENTER}
          x2={CENTER + 10}
          y2={CENTER}
          className="kglab-heading-crosshair"
        />
      </svg>
    </div>
  );
}
