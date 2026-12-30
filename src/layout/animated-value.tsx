import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/use-media-query.ts';
import { Announce } from '../internal/announce.tsx';
import { joinClassNames } from '../internal/join-class-names.ts';
import { formatCount } from '../utils/format-number.ts';
import './animated-value.css';

export type AnimatedValueFormat = (value: number) => string;

const DEFAULT_FORMAT: AnimatedValueFormat = (v) => formatCount(Math.round(v));

export function AnimatedValue(props: {
  value: number;
  duration?: number;
  format?: AnimatedValueFormat;
  className?: string;
}) {
  const duration = props.duration ?? 400;
  const format = props.format ?? DEFAULT_FORMAT;
  const [display, setDisplay] = useState(props.value);
  const animRef = useRef<number | null>(null);
  const displayRef = useRef(props.value);
  const targetRef = useRef(props.value);
  // Read through the hook rather than sampling `matchMedia` here: a
  // `MediaQueryList` is live, and this effect only re-runs when the value or
  // the duration changes. Turning Reduce Motion on part-way through a count
  // has to land on the next render, which is what the subscription buys.
  const prefersReducedMotion = usePrefersReducedMotion();

  displayRef.current = display;

  useEffect(() => {
    if (prefersReducedMotion || duration <= 0) {
      setDisplay(props.value);
      return;
    }

    if (props.value === targetRef.current) return;

    if (animRef.current != null) {
      cancelAnimationFrame(animRef.current);
    }

    const from = displayRef.current;
    const to = props.value;
    targetRef.current = to;
    const startTime = { value: 0 };

    const tick = (timestamp: number) => {
      if (startTime.value === 0) {
        startTime.value = timestamp;
      }

      const elapsed = timestamp - startTime.value;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - (1 - progress) * (1 - progress);
      const current = from + (to - from) * eased;

      setDisplay(current);

      if (progress < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        animRef.current = null;
      }
    };

    animRef.current = requestAnimationFrame(tick);

    return () => {
      if (animRef.current != null) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
    };
  }, [props.value, duration, prefersReducedMotion]);

  return (
    <span className={joinClassNames('kglab-animated-value', props.className)}>
      {/* The tween is a repaint, not a reading. Announcing `display` would
          queue up every frame between the old number and the new one, and the
          only value the listener asked for would arrive last. */}
      <span aria-hidden="true">{format(display)}</span>
      <Announce>{format(props.value)}</Announce>
    </span>
  );
}
