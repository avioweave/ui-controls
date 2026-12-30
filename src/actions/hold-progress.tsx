import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useGestureAbort } from '../internal/use-gesture-abort.ts';
import './hold-progress.css';
import { isTextEntryTarget } from '../internal/keyboard-target.ts';

export type HoldProgressTone =
  'neutral' | 'primary' | 'success' | 'warning' | 'danger';

const DEFAULT_HOLD_DURATION_MS = 1200;
const DEFAULT_TICK_MS = 16;

/**
 * Whether the pointer is still over the control it is holding.
 *
 * Backing out of a hold by sliding off it used to be `onPointerLeave`, which
 * is mouse-only: a touch pointer is implicitly captured to its `pointerdown`
 * target, so `pointerleave` does not arrive until `pointerup` - after the
 * hold it was meant to abandon has already completed. Reading the position
 * off a move the element does receive works for both.
 */
function isOver(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();

  return (
    event.clientX >= box.left &&
    event.clientX <= box.right &&
    event.clientY >= box.top &&
    event.clientY <= box.bottom
  );
}

export function HoldProgress(props: {
  /** Prompt text, for example "Hold E to interact". */
  children?: ReactNode;
  /** Keyboard key that starts the hold, compared case-insensitively against `event.key`. */
  holdKey?: string;
  /** How long the key or pointer must be held before `onComplete` fires. */
  holdDurationMs?: number;
  /** Fires once per hold, when progress first reaches 100. */
  onComplete?: () => void;
  /** Fires when a started hold is released or interrupted before completing. */
  onCancel?: () => void;
  /**
   * Overrides the internal timer with a caller-owned 0-100 value. Supplying this makes the
   * control presentational: it reports progress but starts no timer and fires no callbacks.
   */
  progress?: number;
  disabled?: boolean;
  tone?: HoldProgressTone;
  ariaLabel?: string;
  className?: string;
  /** Interval between progress updates. Exposed so tests can step time deterministically. */
  tickMs?: number;
}) {
  const holdDurationMs = Math.max(
    1,
    props.holdDurationMs ?? DEFAULT_HOLD_DURATION_MS
  );
  const tickMs = Math.max(1, props.tickMs ?? DEFAULT_TICK_MS);
  const isControlled = props.progress !== undefined;

  const [heldMs, setHeldMs] = useState(0);
  const [holding, setHolding] = useState(false);
  const holdingRef = useRef(false);

  // Read by the interval callback, which is created once per hold and would otherwise
  // close over the first render's props.
  // Elapsed time is tracked in a ref as well as state: the interval decides whether the
  // hold is finished, and a state updater is the wrong place to fire onComplete because
  // React may run it more than once for a single tick.
  const heldMsRef = useRef(0);
  /**
   * The pointer that owns the hold, or null when a pointer is not holding.
   *
   * A hold is a commitment over time, which is exactly the interaction a
   * stray touch is most likely to land in the middle of. Capture keeps *this*
   * finger reporting here; the second finger's pointerdown still lands on the
   * button, and without the id its release cancels a hold the first finger is
   * still making.
   */
  const pointerIdRef = useRef<number | null>(null);
  const onCompleteRef = useRef(props.onComplete);
  const onCancelRef = useRef(props.onCancel);
  onCompleteRef.current = props.onComplete;
  onCancelRef.current = props.onCancel;

  const progress = isControlled
    ? clampPercent(props.progress ?? 0)
    : clampPercent((heldMs / holdDurationMs) * 100);

  const complete = progress >= 100;

  const startHold = useCallback(() => {
    if (props.disabled === true || isControlled) return;
    holdingRef.current = true;
    setHolding(true);
  }, [props.disabled, isControlled]);

  // `completed` distinguishes "released after finishing" from "released early", which is
  // the difference between onComplete and onCancel from the caller's point of view.
  const endHold = useCallback((completed: boolean) => {
    // Read from the ref rather than a state updater: firing onCancel inside an updater
    // makes it a side effect React is free to run zero or several times per commit.
    const wasHolding = holdingRef.current;

    holdingRef.current = false;
    heldMsRef.current = 0;
    pointerIdRef.current = null;
    setHolding(false);
    setHeldMs(0);

    if (wasHolding && !completed) {
      onCancelRef.current?.();
    }
  }, []);

  useEffect(() => {
    if (!holding) return;

    heldMsRef.current = 0;

    // The interval says when to repaint; the clock says how long it has been.
    // A tick that arrives late is not replayed, so counting ticks would slow the
    // bar down on a busy page instead of keeping the hold the length it says.
    const startedAt = performance.now();

    const timer = setInterval(() => {
      heldMsRef.current = performance.now() - startedAt;

      if (heldMsRef.current >= holdDurationMs) {
        clearInterval(timer);
        heldMsRef.current = 0;
        holdingRef.current = false;
        setHeldMs(0);
        setHolding(false);
        onCompleteRef.current?.();
        return;
      }

      setHeldMs(heldMsRef.current);
    }, tickMs);

    return () => clearInterval(timer);
  }, [holding, holdDurationMs, tickMs]);

  // A disabled prompt that keeps counting would fire onComplete after the caller took the
  // interaction away, so an in-flight hold is cancelled rather than paused.
  useEffect(() => {
    if (props.disabled === true && holding) {
      endHold(false);
    }
  }, [props.disabled, holding, endHold]);

  // gesture-abort: a hold commits nothing until it completes, so there is no
  // earlier value to put back - the abort is the hold not completing, which is
  // exactly what `endHold(false)` means everywhere else in this component.
  useGestureAbort(holding, () => endHold(false));

  const holdKey = props.holdKey;

  useEffect(() => {
    if (holdKey === undefined || isControlled) return;

    const matches = (event: KeyboardEvent) =>
      event.key.toLowerCase() === holdKey.toLowerCase();

    const onKeyDown = (event: KeyboardEvent) => {
      // Auto-repeat would restart the hold on every repeat and it would never finish.
      if (event.repeat || !matches(event)) return;
      // Bound on `window`: typing the hold key into a field is not a hold.
      if (isTextEntryTarget(event)) return;
      startHold();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (!matches(event)) return;
      endHold(false);
    };

    // A hold survives neither losing focus nor a hidden tab: timers keep running there but
    // the key-up never arrives, so the prompt would complete unattended.
    const onWindowBlur = () => endHold(false);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [holdKey, isControlled, startHold, endHold]);

  const label =
    props.ariaLabel ??
    (typeof props.children === 'string' ? props.children : undefined);

  return (
    <div
      className={joinClassNames(
        'kglab-hold-progress',
        `kglab-hold-progress--${props.tone ?? 'neutral'}`,
        holding ? 'kglab-hold-progress--holding' : undefined,
        complete ? 'kglab-hold-progress--complete' : undefined,
        props.disabled === true ? 'kglab-hold-progress--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-hold-progress"
    >
      <button
        type="button"
        className="kglab-hold-progress-target"
        disabled={props.disabled}
        aria-label={label}
        // A gesture is press-and-hold by construction, and the platform reads a
        // held or right press as a request for its own menu. The menu takes the
        // pointer and keeps the release that would have ended the gesture.
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          // The button owns the pointer for the whole hold, so a finger that
          // wanders keeps reporting to the control it started on rather than
          // to whatever is under it now.
          // A second finger arriving mid-hold is not a new hold.
          if (pointerIdRef.current !== null) return;
          pointerIdRef.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          startHold();
        }}
        onPointerMove={(event) => {
          if (event.pointerId !== pointerIdRef.current) return;
          if (holdingRef.current && !isOver(event)) endHold(false);
        }}
        onPointerUp={(event) => {
          if (event.pointerId !== pointerIdRef.current) return;
          endHold(false);
        }}
        onPointerCancel={(event) => {
          if (event.pointerId !== pointerIdRef.current) return;
          endHold(false);
        }}
        onLostPointerCapture={(event) => {
          if (event.pointerId !== pointerIdRef.current) return;
          endHold(false);
        }}
      >
        <span className="kglab-hold-progress-prompt">{props.children}</span>
        <span
          className="kglab-hold-progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          aria-label={label === undefined ? undefined : `${label} progress`}
        >
          <span
            className="kglab-hold-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </span>
      </button>
    </div>
  );
}

function clampPercent(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, value));
}
