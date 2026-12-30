import { useEffect, useRef, useState } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { formatCount } from '../utils/format-number.ts';
import { clampFinite, clampToRange } from '../internal/gauge-math.ts';
import './xp-bar.css';

export function XpBar(props: {
  current: number;
  max: number;
  level: number;
  label?: string;
  levelPrefix?: string;
  className?: string;
}) {
  const max = Math.max(0, clampFinite(props.max, 0));
  const clamped = clampToRange(props.current, 0, max);
  const percent = max > 0 ? (clamped / max) * 100 : 0;
  const atMax = clamped >= max && max > 0;

  const prevRef = useRef(clamped);
  const prevLevelRef = useRef(props.level);
  const [flash, setFlash] = useState<'gain' | 'level-up' | null>(null);

  useEffect(() => {
    if (props.level > prevLevelRef.current) {
      setFlash('level-up');
    } else if (clamped > prevRef.current) {
      setFlash('gain');
    }
    prevRef.current = clamped;
    prevLevelRef.current = props.level;
  }, [clamped, props.level]);

  useEffect(() => {
    if (!flash) return;
    const duration = flash === 'level-up' ? 600 : 400;
    const id = setTimeout(() => setFlash(null), duration);
    return () => clearTimeout(id);
  }, [flash]);

  return (
    <div
      className={joinClassNames(
        'kglab-xp-bar',
        flash && `kglab-xp-bar-flash-${flash}`,
        props.className
      )}
      role="progressbar"
      aria-label={props.label ?? 'Experience'}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={props.max}
    >
      <div className="kglab-xp-bar-track">
        <div
          className={joinClassNames(
            'kglab-xp-bar-fill',
            atMax && 'kglab-xp-bar-fill-max'
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="kglab-xp-bar-label">
        <span className="kglab-xp-bar-level">
          {props.levelPrefix ?? 'Lv.'} {formatCount(props.level)}
        </span>
        <span className="kglab-xp-bar-value" aria-live="polite">
          {formatCount(clamped)} / {formatCount(props.max)}
        </span>
      </div>
    </div>
  );
}
