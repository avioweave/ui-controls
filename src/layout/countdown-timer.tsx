import { useEffect, useRef, useState } from 'react';
import { Announce } from '../internal/announce.tsx';
import { joinClassNames } from '../internal/join-class-names.ts';
import { type FormatLocale, numberFormat } from '../internal/format-locale.ts';
import './countdown-timer.css';

export type CountdownTimerFormat = 'mm:ss' | 'hh:mm:ss' | 'auto';

function formatSegments(
  totalSeconds: number,
  format: CountdownTimerFormat,
  locale?: FormatLocale
): { segments: string[]; separator: string } {
  const PAD2 = numberFormat(locale, { minimumIntegerDigits: 2 });
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  if (format === 'hh:mm:ss' || (format === 'auto' && hours > 0)) {
    return {
      segments: [
        PAD2.format(hours),
        PAD2.format(minutes),
        PAD2.format(seconds),
      ],
      separator: ':',
    };
  }

  return {
    segments: [PAD2.format(minutes), PAD2.format(seconds)],
    separator: ':',
  };
}

export function CountdownTimer(props: {
  seconds: number;
  running?: boolean;
  format?: CountdownTimerFormat;
  warningThreshold?: number;
  ariaLabel?: string | ((secondsRemaining: number) => string);
  onExpire?: () => void;
  onTick?: (secondsRemaining: number) => void;
  onWarningStart?: () => void;
  onWarningTick?: (secondsRemaining: number) => void;
  /** Said once when the countdown enters the warning window. */
  warningAnnouncement?: string;
  /** Said once when the countdown reaches zero. */
  expiredAnnouncement?: string;
  /** Locale for the digits. Omit to follow the browser. */
  locale?: FormatLocale;
  className?: string;
}) {
  const format = props.format ?? 'auto';
  const running = props.running ?? true;
  const warningThreshold = props.warningThreshold ?? 10;
  const [remaining, setRemaining] = useState(props.seconds);
  const callbackRef = useRef(props.onExpire);
  callbackRef.current = props.onExpire;
  const tickRef = useRef(props.onTick);
  tickRef.current = props.onTick;
  const warningStartRef = useRef(props.onWarningStart);
  warningStartRef.current = props.onWarningStart;
  const warningTickRef = useRef(props.onWarningTick);
  warningTickRef.current = props.onWarningTick;
  const warningFiredRef = useRef(false);
  const shownRef = useRef(props.seconds);

  useEffect(() => {
    setRemaining(props.seconds);
    shownRef.current = props.seconds;
    warningFiredRef.current = false;
  }, [props.seconds]);

  const expired = remaining <= 0;

  useEffect(() => {
    if (!running || expired) return;

    // The interval is the repaint schedule, not the measure. A tick that
    // arrives late is dropped rather than replayed, so a counter stepped one
    // second per fire runs slow by however long the page was busy - and a
    // hidden tab, where the interval is clamped, runs slow by a lot. The
    // deadline is set from the clock here so that pausing costs nothing and
    // resuming does not have to guess.
    const endsAt = performance.now() + shownRef.current * 1000;

    const id = window.setInterval(() => {
      const left = Math.max(0, (endsAt - performance.now()) / 1000);
      const next = Math.max(0, Math.round(left));

      // Every whole second actually crossed is reported, in order. A stall long
      // enough to skip seconds should say which ones went by, not swallow them.
      for (
        let second = shownRef.current - 1;
        second >= Math.max(next, 1);
        second -= 1
      ) {
        tickRef.current?.(second);
        if (second <= warningThreshold) {
          if (!warningFiredRef.current) {
            warningFiredRef.current = true;
            warningStartRef.current?.();
          }
          warningTickRef.current?.(second);
        }
      }

      if (next === shownRef.current) return;

      shownRef.current = next;
      setRemaining(next);
      if (next <= 0) callbackRef.current?.();
    }, 1000);

    return () => window.clearInterval(id);
  }, [running, expired, warningThreshold]);

  const warning = !expired && remaining <= warningThreshold;
  const { segments, separator } = formatSegments(
    remaining,
    format,
    props.locale
  );
  const ceilRemaining = Math.ceil(Math.max(0, remaining));
  const resolvedAriaLabel =
    typeof props.ariaLabel === 'function'
      ? props.ariaLabel(ceilRemaining)
      : (props.ariaLabel ?? `${ceilRemaining} seconds remaining`);

  // A timer's implicit `aria-live` is `off`, and this one leaves it there: a
  // live countdown is one announcement per second for as long as it runs, and
  // it buries whatever else the page had to say. The label still carries the
  // remaining time for a reader that asks. What is announced is the two moments
  // that change what the user should do - both derived from a comparison, so
  // each of them is said once however often the number underneath it moves.
  const announcement = expired
    ? (props.expiredAnnouncement ?? 'Time is up')
    : warning
      ? (props.warningAnnouncement ?? `${warningThreshold} seconds remaining`)
      : '';

  return (
    <span
      role="timer"
      aria-atomic="true"
      aria-label={resolvedAriaLabel}
      className={joinClassNames(
        'kglab-countdown',
        expired ? 'kglab-countdown-expired' : undefined,
        warning ? 'kglab-countdown-warning' : undefined,
        props.className
      )}
    >
      {segments.map((segment, index) => (
        <span key={index}>
          {index > 0 ? (
            <span className="kglab-countdown-separator" aria-hidden="true">
              {separator}
            </span>
          ) : null}
          <span className="kglab-countdown-segment">{segment}</span>
        </span>
      ))}
      <Announce assertive={expired}>{announcement}</Announce>
    </span>
  );
}
