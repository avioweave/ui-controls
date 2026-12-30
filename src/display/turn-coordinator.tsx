import { clampFinite } from '../internal/gauge-math.ts';
import {
  INSTRUMENT_CENTER as CENTER,
  INSTRUMENT_RADIUS as RADIUS,
  INSTRUMENT_SIZE as SIZE,
} from '../internal/instrument-frame.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './display.css';

export type TurnCoordinatorProps = {
  /** Turn rate in degrees per second. Positive is right. Non-finite clamps to 0. */
  turnRateDegPerSec: number;
  /** Slip/skid ball deflection, −1 (full left) to +1 (full right). Non-finite clamps to 0. */
  slipSkid: number;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

const STANDARD_RATE = 3;

export function TurnCoordinator(props: TurnCoordinatorProps) {
  const turnRate = clampFinite(props.turnRateDegPerSec, 0);
  const slip = Math.max(-1, Math.min(1, clampFinite(props.slipSkid, 0)));
  const disabled = props.disabled === true;

  const maxRoll = 30;
  const rollAngle = Math.max(
    -maxRoll,
    Math.min(maxRoll, (turnRate / STANDARD_RATE) * maxRoll)
  );

  const ballX = CENTER + slip * 20;

  const label =
    props.ariaLabel ??
    `Turn ${Math.abs(turnRate) < 0.5 ? 'level' : turnRate > 0 ? 'right' : 'left'}, ${Math.abs(turnRate).toFixed(1)}°/s${Math.abs(slip) > 0.1 ? `, ${slip > 0 ? 'skid right' : 'skid left'}` : ''}`;

  return (
    <div
      className={joinClassNames(
        'kglab-turn',
        disabled ? 'kglab-turn--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-turn"
      role="img"
      aria-label={label}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="kglab-turn-dial"
        aria-hidden="true"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS + 4}
          className="kglab-turn-bezel"
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          className="kglab-turn-face"
        />

        <line
          x1={CENTER - 30}
          y1={CENTER - RADIUS + 16}
          x2={CENTER - 30}
          y2={CENTER - RADIUS + 24}
          className="kglab-turn-rate-mark"
        />
        <line
          x1={CENTER + 30}
          y1={CENTER - RADIUS + 16}
          x2={CENTER + 30}
          y2={CENTER - RADIUS + 24}
          className="kglab-turn-rate-mark"
        />

        <polygon
          points={`${CENTER},${CENTER - RADIUS + 2} ${CENTER - 5},${CENTER - RADIUS + 10} ${CENTER + 5},${CENTER - RADIUS + 10}`}
          className="kglab-turn-index"
        />

        <g transform={`rotate(${rollAngle}, ${CENTER}, ${CENTER})`}>
          <line
            x1={CENTER - 50}
            y1={CENTER + 5}
            x2={CENTER - 15}
            y2={CENTER + 5}
            className="kglab-turn-wing"
          />
          <line
            x1={CENTER + 15}
            y1={CENTER + 5}
            x2={CENTER + 50}
            y2={CENTER + 5}
            className="kglab-turn-wing"
          />

          <polygon
            points={`${CENTER - 50},${CENTER + 5} ${CENTER - 50},${CENTER + 12} ${CENTER - 42},${CENTER + 5}`}
            className="kglab-turn-wingtip"
          />
          <polygon
            points={`${CENTER + 50},${CENTER + 5} ${CENTER + 50},${CENTER + 12} ${CENTER + 42},${CENTER + 5}`}
            className="kglab-turn-wingtip"
          />

          <circle
            cx={CENTER}
            cy={CENTER + 5}
            r={4}
            className="kglab-turn-fuselage"
          />
          <line
            x1={CENTER}
            y1={CENTER + 1}
            x2={CENTER}
            y2={CENTER - 10}
            className="kglab-turn-tail"
          />
        </g>

        <text
          x={CENTER - 50}
          y={CENTER - 25}
          className="kglab-turn-label"
          textAnchor="middle"
        >
          L
        </text>
        <text
          x={CENTER + 50}
          y={CENTER - 25}
          className="kglab-turn-label"
          textAnchor="middle"
        >
          R
        </text>
        <text
          x={CENTER}
          y={CENTER - 30}
          className="kglab-turn-title"
          textAnchor="middle"
        >
          TURN COORDINATOR
        </text>
        <text
          x={CENTER}
          y={CENTER + 50}
          className="kglab-turn-no-pitch"
          textAnchor="middle"
        >
          NO PITCH INFORMATION
        </text>

        <rect
          x={CENTER - 25}
          y={CENTER + 60}
          width={50}
          height={14}
          rx={7}
          className="kglab-turn-ball-tube"
        />
        <line
          x1={CENTER - 4}
          y1={CENTER + 60}
          x2={CENTER - 4}
          y2={CENTER + 74}
          className="kglab-turn-ball-center"
        />
        <line
          x1={CENTER + 4}
          y1={CENTER + 60}
          x2={CENTER + 4}
          y2={CENTER + 74}
          className="kglab-turn-ball-center"
        />
        <circle
          cx={ballX}
          cy={CENTER + 67}
          r={5}
          className="kglab-turn-ball"
          data-testid="kglab-turn-ball"
        />
      </svg>
    </div>
  );
}
