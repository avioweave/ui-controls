import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { frameDeltaSeconds } from '../internal/frame-delta.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useScopedId } from '../internal/use-scoped-id.ts';
import { formatFixedNumber } from '../utils/format-number.ts';
import './direction-pad.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { useGestureAbort } from '../internal/use-gesture-abort.ts';
import { isTextEntryTarget } from '../internal/keyboard-target.ts';

/** How far one press deflects the stick before the ramp takes over. */
const STEP = 0.1;
/**
 * How far the stick travels per second while a key is held.
 *
 * The ramp is the component's, not the keyboard driver's. OS auto-repeat is a
 * user setting - its delay and its rate are both configurable, the spec fixes
 * neither, and where repeat is switched off it never arrives at all - so a
 * stick that deflected by counting keydowns moved at a speed set in System
 * Settings. At this rate full deflection takes a quarter of a second from the
 * first press on every machine.
 */
const DEFLECT_PER_SECOND = 4;

// Physical, not inline: this is a movement vector for a player character,
// and left is left on a d-pad in every locale. `check:inline-axis-keys` holds
// it that way, so a later pass at RTL cannot mirror it by reflex (#336).
const DIRECTIONS = new Map([
  ['ArrowUp', { x: 0, y: 1 }],
  ['ArrowDown', { x: 0, y: -1 }],
  ['ArrowLeft', { x: -1, y: 0 }],
  ['ArrowRight', { x: 1, y: 0 }],
]);

function clampMagnitude(x: number, y: number) {
  const magnitude = Math.hypot(x, y);
  if (magnitude <= 1) return { x, y };
  return { x: x / magnitude, y: y / magnitude };
}

const CENTRE = { x: 0, y: 0 };

const samePoint = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  a.x === b.x && a.y === b.y;

function defaultFormatValueText(value: { x: number; y: number }): string {
  return `x ${formatFixedNumber(value.x, 1)}, y ${formatFixedNumber(value.y, 1)}`;
}

export function DirectionPad(props: {
  label: string;
  value?: { x: number; y: number };
  defaultValue?: { x: number; y: number };
  onChange?: (value: { x: number; y: number }) => void;
  formatValueText?: (value: { x: number; y: number }) => string;
  hint?: ReactNode;
  disabled?: boolean;
  bindKeyboard?: boolean;
  className?: string;
}) {
  const labelId = useScopedId('kglab-direction-pad-label');
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [internalValue, setInternalValue] = useState(
    props.defaultValue ?? { x: 0, y: 0 }
  );
  const value = props.value ?? internalValue;

  const thumbStyle = useMemo(
    () =>
      ({
        transform: `translate(${value.x * 1.8}rem, ${value.y * -1.8}rem)`,
      }) satisfies CSSProperties,
    [value.x, value.y]
  );

  const onChangeRef = useRef(props.onChange);
  onChangeRef.current = props.onChange;
  const controlledRef = useRef(props.value !== undefined);
  controlledRef.current = props.value !== undefined;

  const updateValue = useCallback((nextValue: { x: number; y: number }) => {
    if (!controlledRef.current) {
      setInternalValue(nextValue);
    }
    onChangeRef.current?.(nextValue);
  }, []);

  const reset = useCallback(() => {
    pointerIdRef.current = null;
    setIsActive(false);
    updateValue({ x: 0, y: 0 });
  }, [updateValue]);

  const updateFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const surface = surfaceRef.current;
    if (!surface || props.disabled) {
      return;
    }

    const rect = surface.getBoundingClientRect();
    const radius = rect.width / 2;
    const centerX = rect.left + radius;
    const centerY = rect.top + radius;
    const offsetX = (event.clientX - centerX) / radius;
    const offsetY = (event.clientY - centerY) / radius;
    const magnitude = Math.hypot(offsetX, offsetY);
    const scale = magnitude > 1 ? 1 / magnitude : 1;

    updateValue({
      x: offsetX * scale,
      y: -offsetY * scale,
    });
  };

  const valueRef = useRef(value);
  valueRef.current = value;

  /**
   * The direction keys currently down, and the frame the ramp last ran on.
   *
   * A held key arrives as a run of keydowns with no keyup between them, so
   * what is held has to be tracked rather than counted - the run says nothing
   * about how long the key has been down, only how the machine is configured.
   */
  const heldRef = useRef(new Set<string>());
  const [held, setHeld] = useState(0);
  const frameRef = useRef<number | null>(null);

  const press = useCallback(
    (key: string) => {
      const direction = DIRECTIONS.get(key);
      if (direction === undefined || heldRef.current.has(key)) return false;

      heldRef.current.add(key);
      setHeld(heldRef.current.size);
      // The first press moves immediately: a tap has to register, and waiting
      // a frame to start would make the stick feel late off the mark.
      const current = valueRef.current;
      updateValue(
        clampMagnitude(
          current.x + direction.x * STEP,
          current.y + direction.y * STEP
        )
      );
      return true;
    },
    [updateValue]
  );

  /**
   * Lets a key go, and centres the stick once the last one is up.
   *
   * Releasing the stick centres it, exactly as letting go of the pointer
   * does. A key held while focus moves away delivers its keyup elsewhere, so
   * blur releases everything.
   */
  const release = useCallback(
    (key: string | null) => {
      if (key === null) heldRef.current.clear();
      else if (!heldRef.current.delete(key)) return;

      setHeld(heldRef.current.size);
      if (heldRef.current.size === 0 && !samePoint(valueRef.current, CENTRE)) {
        updateValue(CENTRE);
      }
    },
    [updateValue]
  );

  // The ramp, which is what makes the deflection the component's own clock
  // rather than the keyboard's repeat rate.
  useEffect(() => {
    if (held === 0) {
      frameRef.current = null;
      return;
    }

    let frame = 0;
    const step = (now: number) => {
      const since = frameRef.current;
      frameRef.current = now;

      if (since !== null) {
        let { x, y } = valueRef.current;

        for (const key of heldRef.current) {
          const direction = DIRECTIONS.get(key);
          if (direction === undefined) continue;
          const travel = frameDeltaSeconds(now, since) * DEFLECT_PER_SECOND;
          x += direction.x * travel;
          y += direction.y * travel;
        }
        const next = clampMagnitude(x, y);
        if (!samePoint(next, valueRef.current)) updateValue(next);
      }
      frame = window.requestAnimationFrame(step);
    };

    frame = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(frame);
      frameRef.current = null;
    };
  }, [held, updateValue]);

  // A stick has one value it is ever meant to be left at, and a release puts
  // it there. So the snapshot Escape restores is the centre, and the only part
  // of the abort the pointer path does not already do is handing the capture
  // back before the release that would have ended it never arrives.
  useGestureAbort(isActive, () => {
    const surface = surfaceRef.current;
    const pointerId = pointerIdRef.current;
    if (pointerId !== null && surface?.hasPointerCapture(pointerId) === true) {
      surface.releasePointerCapture(pointerId);
    }
    heldRef.current.clear();
    setHeld(0);
    pointerIdRef.current = null;
    setIsActive(false);
    updateValue(CENTRE);
  });

  /** Let go of every held direction and put the stick back at the centre. */
  const recentre = () => {
    heldRef.current.clear();
    setHeld(0);
    reset();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (props.disabled) return;
    // Alt+Arrow is the browser's history, not a direction.
    if (hasCommandModifier(event)) return;

    // `Home` means centre whether or not the pad has moved, and nothing above
    // this control claims it. `Escape` is claimed - every open layer answers
    // it - so the pad only takes it when there is something to let go of, and
    // stops it where it takes it. `preventDefault` alone would recentre the
    // pad *and* close the dialog it sits in, and a centred pad that swallowed
    // the press would leave that dialog with no Escape at all.
    if (event.key === 'Home') {
      recentre();
      event.preventDefault();
      return;
    }
    if (event.key === 'Escape') {
      if (heldRef.current.size === 0 && samePoint(value, CENTRE)) return;
      recentre();
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (!DIRECTIONS.has(event.key)) return;
    event.preventDefault();
    press(event.key);
  };

  const handleKeyUp = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (hasCommandModifier(event)) return;
    if (!DIRECTIONS.has(event.key)) return;
    release(event.key);
  };

  useEffect(() => {
    if (!props.bindKeyboard || props.disabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (hasCommandModifier(event)) return;
      // Bound on `window`, so an arrow key aimed at a text caret arrives here
      // too - and `preventDefault()` below would stop the caret moving.
      if (isTextEntryTarget(event)) return;
      if (!DIRECTIONS.has(event.key)) return;
      event.preventDefault();
      press(event.key);
    };
    const onKeyUp = (event: KeyboardEvent) => release(event.key);
    const onWindowBlur = () => release(null);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [props.bindKeyboard, props.disabled, press, release]);

  return (
    <div className={joinClassNames('kglab-direction-pad', props.className)}>
      <span className="kglab-direction-pad-label" id={labelId}>
        {props.label}
      </span>
      <div
        ref={surfaceRef}
        className={joinClassNames(
          'kglab-direction-pad-surface',
          isActive && 'is-active',
          props.disabled && 'kglab-direction-pad-surface--disabled',
          props.disabled && 'is-disabled'
        )}
        role="slider"
        aria-label={props.label}
        aria-valuetext={(props.formatValueText ?? defaultFormatValueText)(
          value
        )}
        aria-disabled={props.disabled ?? undefined}
        tabIndex={props.disabled ? -1 : 0}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={() => release(null)}
        // A gesture is press-and-hold by construction, and the platform reads a
        // held or right press as a request for its own menu. The menu takes the
        // pointer and keeps the release that would have ended the gesture.
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          // A second finger arriving mid-drag is not a new grab: without this
          // it would re-centre the stick on itself and hand the gesture over.
          if (props.disabled || pointerIdRef.current !== null) {
            return;
          }

          // The press starts a drag, not a click. Its default begins a text
          // selection, and the capture below then drags that selection across
          // whatever the finger crosses. Focus is the only thing the default
          // was doing for a div, so take it back by hand.
          event.preventDefault();
          event.currentTarget.focus();
          pointerIdRef.current = event.pointerId;
          setIsActive(true);
          event.currentTarget.setPointerCapture(event.pointerId);
          updateFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (pointerIdRef.current !== event.pointerId || props.disabled) {
            return;
          }

          updateFromPointer(event);
        }}
        onPointerUp={(event) => {
          if (pointerIdRef.current !== event.pointerId) {
            return;
          }

          event.currentTarget.releasePointerCapture(event.pointerId);
          reset();
        }}
        onPointerCancel={(event) => {
          if (pointerIdRef.current !== event.pointerId) {
            return;
          }

          reset();
        }}
      >
        <div className="kglab-direction-pad-grid" aria-hidden="true" />
        <div className="kglab-direction-pad-thumb" style={thumbStyle} />
      </div>
      {props.hint ? (
        <small className="kglab-direction-pad-hint">{props.hint}</small>
      ) : null}
    </div>
  );
}
