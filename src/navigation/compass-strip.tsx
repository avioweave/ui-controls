import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './compass-strip.css';

export type CompassMarker = {
  /** Bearing in degrees (0–360, where 0/360 is north). */
  bearingDeg: number;
  /** Short text drawn at the marker position. */
  label: string;
  /** Glyph or node drawn above the label. */
  icon?: ReactNode;
  /** Free-form grouping, exposed as `data-kind` for caller styling. */
  kind?: string;
};

export type CompassStripProps = {
  /** Current heading in degrees (0–360, where 0 is north, 90 east). */
  headingDeg: number;
  /** How many degrees the strip shows to each side of the heading. Default 90. */
  fovDeg?: number;
  /** Markers at specific bearings (quest objectives, waypoints, POIs). */
  markers?: readonly CompassMarker[];
  /** Whether to show intercardinal labels (NE, SE, SW, NW). Default true. */
  showIntercardinals?: boolean;
  /** Whether to show the numeric heading readout beneath the strip. Default true. */
  showHeading?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

type CardinalTick = {
  bearingDeg: number;
  label: string;
  major: boolean;
};

const CARDINALS: CardinalTick[] = [
  { bearingDeg: 0, label: 'N', major: true },
  { bearingDeg: 45, label: 'NE', major: false },
  { bearingDeg: 90, label: 'E', major: true },
  { bearingDeg: 135, label: 'SE', major: false },
  { bearingDeg: 180, label: 'S', major: true },
  { bearingDeg: 225, label: 'SW', major: false },
  { bearingDeg: 270, label: 'W', major: true },
  { bearingDeg: 315, label: 'NW', major: false },
];

function normalizeDeg(deg: number): number {
  const mod = ((deg % 360) + 360) % 360;
  return mod;
}

function angleDelta(from: number, to: number): number {
  const raw = normalizeDeg(to) - normalizeDeg(from);
  if (raw > 180) return raw - 360;
  if (raw < -180) return raw + 360;
  return raw;
}

function headingToCardinal(deg: number): string {
  const n = normalizeDeg(deg);
  if (n >= 337.5 || n < 22.5) return 'N';
  if (n < 67.5) return 'NE';
  if (n < 112.5) return 'E';
  if (n < 157.5) return 'SE';
  if (n < 202.5) return 'S';
  if (n < 247.5) return 'SW';
  if (n < 292.5) return 'W';
  return 'NW';
}

export function CompassStrip(props: CompassStripProps) {
  const headingDeg = Number.isFinite(props.headingDeg)
    ? normalizeDeg(props.headingDeg)
    : 0;
  const rawFov = props.fovDeg ?? 90;
  const fovDeg = Number.isFinite(rawFov) ? Math.max(1, rawFov) : 90;
  const markers = props.markers ?? [];
  const showIntercardinals = props.showIntercardinals !== false;
  const showHeading = props.showHeading !== false;
  const disabled = props.disabled === true;
  const label = props.ariaLabel ?? 'Compass';

  const cardinals = showIntercardinals
    ? CARDINALS
    : CARDINALS.filter((c) => c.major);

  const visibleCardinals = cardinals.filter(
    (c) => Math.abs(angleDelta(headingDeg, c.bearingDeg)) <= fovDeg
  );

  const visibleMarkers = markers.filter(
    (m) => Math.abs(angleDelta(headingDeg, m.bearingDeg)) <= fovDeg
  );

  const degToPercent = (bearingDeg: number) => {
    const delta = angleDelta(headingDeg, bearingDeg);
    return 50 + (delta / fovDeg) * 50;
  };

  const cardinal = headingToCardinal(headingDeg);
  const rounded = normalizeDeg(Math.round(headingDeg));
  const valueText = `${rounded}° ${cardinal}`;

  return (
    <div
      className={joinClassNames(
        'kglab-compass-strip',
        disabled ? 'kglab-compass-strip--disabled' : undefined,
        props.className
      )}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={rounded}
      aria-valuetext={valueText}
      aria-disabled={disabled || undefined}
      data-testid="kglab-compass-strip"
    >
      <div className="kglab-compass-strip-track">
        {visibleCardinals.map((c) => (
          <span
            key={c.label}
            className={joinClassNames(
              'kglab-compass-strip-cardinal',
              c.major ? 'kglab-compass-strip-cardinal--major' : undefined
            )}
            aria-hidden="true"
            style={{ left: `${degToPercent(c.bearingDeg)}%` }}
          >
            {c.label}
          </span>
        ))}
        {visibleMarkers.map((m, index) => (
          <span
            key={`${m.bearingDeg}-${index}`}
            className="kglab-compass-strip-marker"
            data-kind={m.kind}
            title={m.label}
            aria-hidden="true"
            style={{ left: `${degToPercent(m.bearingDeg)}%` }}
          >
            {m.icon ?? m.label}
          </span>
        ))}
        <span className="kglab-compass-strip-needle" aria-hidden="true" />
      </div>
      {showHeading && (
        <div className="kglab-compass-strip-heading">
          {rounded}° {cardinal}
        </div>
      )}
    </div>
  );
}
