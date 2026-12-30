import { clampFinite } from '../internal/gauge-math.ts';
import {
  INSTRUMENT_CENTER as CENTER,
  INSTRUMENT_RADIUS as RADIUS,
  INSTRUMENT_SIZE as SIZE,
} from '../internal/instrument-frame.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useScopedId } from '../internal/use-scoped-id.ts';
import './display.css';

export type AttitudeIndicatorProps = {
  /** Pitch angle in degrees. Positive is nose-up. Non-finite clamps to 0. */
  pitchDeg: number;
  /** Roll angle in degrees. Positive is right-wing-down. Non-finite clamps to 0. */
  rollDeg: number;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

const PITCH_SCALE = 2;

export function AttitudeIndicator(props: AttitudeIndicatorProps) {
  const pitch = clampFinite(props.pitchDeg, 0);
  const roll = clampFinite(props.rollDeg, 0);
  const disabled = props.disabled === true;
  const clipId = useScopedId('kglab-attitude-clip');

  const pitchOffset = Math.max(-RADIUS, Math.min(RADIUS, pitch * PITCH_SCALE));
  const label =
    props.ariaLabel ??
    `Attitude, pitch ${pitch > 0 ? '+' : ''}${Math.round(pitch)}°, roll ${roll > 0 ? '+' : ''}${Math.round(roll)}°`;

  const pitchLines: { y: number; label: string; major: boolean }[] = [];
  for (let deg = -30; deg <= 30; deg += 5) {
    if (deg === 0) continue;
    pitchLines.push({
      y: -deg * PITCH_SCALE,
      label: String(Math.abs(deg)),
      major: deg % 10 === 0,
    });
  }

  const bankAngles = [10, 20, 30, 45, 60];

  return (
    <div
      className={joinClassNames(
        'kglab-attitude',
        disabled ? 'kglab-attitude--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-attitude"
      role="img"
      aria-label={label}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="kglab-attitude-dial"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx={CENTER} cy={CENTER} r={RADIUS} />
          </clipPath>
        </defs>

        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS + 4}
          className="kglab-attitude-bezel"
        />

        <g clipPath={`url(#${clipId})`}>
          <g transform={`rotate(${-roll}, ${CENTER}, ${CENTER})`}>
            <g transform={`translate(0, ${pitchOffset})`}>
              <rect
                x={0}
                y={0}
                width={SIZE}
                height={CENTER}
                className="kglab-attitude-sky"
              />
              <rect
                x={0}
                y={CENTER}
                width={SIZE}
                height={CENTER}
                className="kglab-attitude-ground"
              />
              <line
                x1={0}
                y1={CENTER}
                x2={SIZE}
                y2={CENTER}
                className="kglab-attitude-horizon"
              />

              {pitchLines.map((line) => {
                const w = line.major ? 40 : 20;
                return (
                  <g key={line.y}>
                    <line
                      x1={CENTER - w / 2}
                      y1={CENTER + line.y}
                      x2={CENTER + w / 2}
                      y2={CENTER + line.y}
                      className="kglab-attitude-pitch-line"
                    />
                    {line.major ? (
                      <>
                        <text
                          x={CENTER - w / 2 - 6}
                          y={CENTER + line.y}
                          className="kglab-attitude-pitch-label"
                          textAnchor="end"
                          dominantBaseline="central"
                        >
                          {line.label}
                        </text>
                        <text
                          x={CENTER + w / 2 + 6}
                          y={CENTER + line.y}
                          className="kglab-attitude-pitch-label"
                          textAnchor="start"
                          dominantBaseline="central"
                        >
                          {line.label}
                        </text>
                      </>
                    ) : null}
                  </g>
                );
              })}
            </g>
          </g>
        </g>

        <g>
          {bankAngles.map((angle) => {
            const rad = ((angle - 90) * Math.PI) / 180;
            const negRad = ((-angle - 90) * Math.PI) / 180;
            const r1 = RADIUS - 2;
            const r2 = RADIUS + 2;
            return (
              <g key={angle}>
                <line
                  x1={CENTER + r1 * Math.cos(negRad)}
                  y1={CENTER + r1 * Math.sin(negRad)}
                  x2={CENTER + r2 * Math.cos(negRad)}
                  y2={CENTER + r2 * Math.sin(negRad)}
                  className="kglab-attitude-bank-tick"
                />
                <line
                  x1={CENTER + r1 * Math.cos(rad)}
                  y1={CENTER + r1 * Math.sin(rad)}
                  x2={CENTER + r2 * Math.cos(rad)}
                  y2={CENTER + r2 * Math.sin(rad)}
                  className="kglab-attitude-bank-tick"
                />
              </g>
            );
          })}
          <polygon
            points={`${CENTER},${CENTER - RADIUS + 1} ${CENTER - 5},${CENTER - RADIUS + 8} ${CENTER + 5},${CENTER - RADIUS + 8}`}
            className="kglab-attitude-bank-pointer"
          />
        </g>

        <g className="kglab-attitude-wings">
          <line
            x1={CENTER - 45}
            y1={CENTER}
            x2={CENTER - 15}
            y2={CENTER}
            className="kglab-attitude-wing"
          />
          <line
            x1={CENTER + 15}
            y1={CENTER}
            x2={CENTER + 45}
            y2={CENTER}
            className="kglab-attitude-wing"
          />
          <rect
            x={CENTER - 3}
            y={CENTER - 3}
            width={6}
            height={6}
            className="kglab-attitude-center-dot"
          />
        </g>
      </svg>
    </div>
  );
}
