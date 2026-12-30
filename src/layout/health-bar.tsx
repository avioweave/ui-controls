import { useEffect, useRef, useState } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { formatCount } from '../utils/format-number.ts';
import { clampFinite, clampToRange } from '../internal/gauge-math.ts';
import './health-bar.css';

export function HealthBar(props: {
  current: number;
  max: number;
  label?: string;
  showValue?: boolean;
  className?: string;
}) {
  const max = Math.max(1, clampFinite(props.max, 1));
  const current = clampToRange(props.current, 0, max);
  const percent = (current / max) * 100;
  const prevRef = useRef(current);
  const [flash, setFlash] = useState<'damage' | 'heal' | null>(null);

  useEffect(() => {
    if (current < prevRef.current) {
      setFlash('damage');
    } else if (current > prevRef.current) {
      setFlash('heal');
    }
    prevRef.current = current;
  }, [current]);

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 400);
    return () => clearTimeout(id);
  }, [flash]);

  const variant =
    percent <= 25 ? 'critical' : percent <= 50 ? 'low' : 'healthy';

  return (
    <div
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={props.label ?? 'Health'}
      className={joinClassNames(
        'kglab-health-bar',
        `kglab-health-bar-${variant}`,
        flash && `kglab-health-bar-flash-${flash}`,
        props.className
      )}
    >
      <div className="kglab-health-bar-fill" style={{ width: `${percent}%` }} />
      {props.showValue !== false ? (
        <span className="kglab-health-bar-label" aria-live="polite">
          {formatCount(current)} / {formatCount(max)}
        </span>
      ) : null}
    </div>
  );
}
