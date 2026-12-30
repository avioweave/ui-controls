import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './movable-window.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { useGestureAbort } from '../internal/use-gesture-abort.ts';

/** How far one arrow-key press moves the window. */
export const MOVABLE_WINDOW_NUDGE_PX = 8;
/** How far Shift + arrow moves the window. */
export const MOVABLE_WINDOW_NUDGE_COARSE_PX = 40;

export type MovableWindowPosition = { x: number; y: number };

/** Optional travel limits, in the same coordinate space as `x`/`y`. */
export type MovableWindowBounds = {
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
};

export type MovableWindowProps = {
  /** Title-bar text. Also names the window for assistive tech. */
  title: ReactNode;
  children: ReactNode;
  /** Controlled position. Omit to let the window own its own. */
  position?: MovableWindowPosition;
  /** Uncontrolled starting position. Ignored when `position` is supplied. */
  defaultPosition?: MovableWindowPosition;
  /**
   * Travel limits. Numeric rather than measured, so a caller decides the play
   * area explicitly and the window never depends on layout having happened.
   */
  bounds?: MovableWindowBounds;
  /** Called on every position change, dragging or keyboard. */
  onMove?: (position: MovableWindowPosition) => void;
  /** Called once, with the resting position, when a drag finishes. */
  onMoveEnd?: (position: MovableWindowPosition) => void;
  /** Controlled minimized state. Omit to let the window own its own. */
  minimized?: boolean;
  /** Uncontrolled starting minimized state. Ignored when `minimized` is supplied. */
  defaultMinimized?: boolean;
  /** Show the minimize button. Default false. */
  showMinimize?: boolean;
  /** Called with the state the window is moving to. */
  onMinimizeChange?: (minimized: boolean) => void;
  /** Show the close button. Default false. */
  showClose?: boolean;
  /** Called when the close button is pressed. */
  onClose?: () => void;
  /** CSS width for the window. Default `auto`. */
  width?: string | number;
  /** Freeze the window in place and dim it. Buttons go disabled too. */
  disabled?: boolean;
  /** Overrides the title as the accessible name. */
  ariaLabel?: string;
  /** Labels for the title-bar buttons, for translation. */
  minimizeLabel?: string;
  restoreLabel?: string;
  closeLabel?: string;
  className?: string;
};

function clampAxis(value: number, min?: number, max?: number): number {
  let next = value;
  // min first, so a caller passing min > max lands on min rather than silently
  // inverting the range.
  if (max !== undefined && Number.isFinite(max)) next = Math.min(max, next);
  if (min !== undefined && Number.isFinite(min)) next = Math.max(min, next);
  return next;
}

function clampPosition(
  position: MovableWindowPosition,
  bounds: MovableWindowBounds | undefined
): MovableWindowPosition {
  const x = Number.isFinite(position.x) ? position.x : 0;
  const y = Number.isFinite(position.y) ? position.y : 0;
  if (bounds === undefined) return { x, y };
  return {
    x: clampAxis(x, bounds.minX, bounds.maxX),
    y: clampAxis(y, bounds.minY, bounds.maxY),
  };
}

const samePosition = (a: MovableWindowPosition, b: MovableWindowPosition) =>
  a.x === b.x && a.y === b.y;

const ORIGIN: MovableWindowPosition = { x: 0, y: 0 };

/**
 * The keys that nudge, and so the keys whose release ends the nudge.
 *
 * Physical: a nudge moves the window in viewport space, which is the space
 * the drag it stands in for uses. It does not mirror under `dir="rtl"` (#336).
 */
const NUDGE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

/*
 * A panel the player drags around by its title bar, with optional minimize and
 * close buttons.
 *
 * Dragging tracks the pointer by offset from where the drag started rather than
 * by measuring the window, so it never needs the element's box and behaves the
 * same before first layout. Arrow keys move it too — a window that only responds
 * to a pointer is unusable by keyboard, and this one is meant to hold content.
 */
export function MovableWindow(props: MovableWindowProps) {
  const {
    bounds,
    showMinimize = false,
    showClose = false,
    minimizeLabel = 'Minimize',
    restoreLabel = 'Restore',
    closeLabel = 'Close',
  } = props;
  const disabled = props.disabled === true;

  const [ownPosition, setOwnPosition] = useState(() =>
    clampPosition(props.defaultPosition ?? ORIGIN, bounds)
  );
  const position = clampPosition(props.position ?? ownPosition, bounds);

  const [ownMinimized, setOwnMinimized] = useState(
    props.defaultMinimized === true
  );
  const minimized = props.minimized ?? ownMinimized;

  const [dragging, setDragging] = useState(false);
  /**
   * Whether a keyboard nudge is in progress.
   *
   * OS auto-repeat delivers a held arrow as a run of keydowns with no keyup
   * between them. Reporting a completed move on each of those makes one press
   * look like dozens to anything that treats `onMoveEnd` as a commit - a
   * layout written to storage, an entry pushed onto an undo stack. The
   * pointer path fires it once, on release, and so does this.
   */
  const nudgingRef = useRef(false);
  // Pointer position minus window position at drag start; the whole drag is
  // clientX/Y minus this, so grabbing the bar anywhere keeps that grab point.
  const grabOffsetRef = useRef(ORIGIN);
  // Where the window sat when the grab began. Escape is this put back, and
  // nothing else in the drag remembers it: the move works from the offset.
  const grabPositionRef = useRef(ORIGIN);
  /**
   * The pointer that owns the drag, or null when nothing is dragging.
   *
   * Move and release listen on the window, so they hear every pointer on the
   * page. Without this a second finger anywhere drags the window to itself and
   * its release ends a drag the first finger is still holding.
   */
  const pointerIdRef = useRef<number | null>(null);
  const positionRef = useLatestRef(position);
  const onMoveRef = useLatestRef(props.onMove);
  const onMoveEndRef = useLatestRef(props.onMoveEnd);
  const controlled = props.position !== undefined;
  const controlledRef = useLatestRef(controlled);
  const boundsRef = useLatestRef(bounds);

  const moveTo = useCallback(
    (next: MovableWindowPosition) => {
      const clamped = clampPosition(next, boundsRef.current);
      if (samePosition(clamped, positionRef.current)) return;
      if (!controlledRef.current) setOwnPosition(clamped);
      onMoveRef.current?.(clamped);
    },
    [boundsRef, controlledRef, onMoveRef, positionRef]
  );

  // The drag continues outside the title bar, so move/up live on the window.
  useEffect(() => {
    if (!dragging) return;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerIdRef.current) return;
      moveTo({
        x: event.clientX - grabOffsetRef.current.x,
        y: event.clientY - grabOffsetRef.current.y,
      });
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerIdRef.current) return;
      pointerIdRef.current = null;
      setDragging(false);
      onMoveEndRef.current?.(positionRef.current);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [dragging, moveTo, onMoveEndRef, positionRef]);

  // The drag is over either way, so the caller hears `onMoveEnd` as it would
  // for a release - with the position the window is going back to.
  useGestureAbort(dragging, () => {
    pointerIdRef.current = null;
    setDragging(false);
    moveTo(grabPositionRef.current);
    onMoveEndRef.current?.(grabPositionRef.current);
  });

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    // A second pointer arriving mid-drag is a second finger, not a new grab.
    if (pointerIdRef.current !== null) return;
    // Moving a window is a drag, and the press that starts it would otherwise
    // start a selection that is painted across the page behind it. The bar is
    // not focusable; its title is the handle, so the focus the default would
    // have found goes there.
    event.preventDefault();
    event.currentTarget
      .querySelector<HTMLElement>('.kglab-movable-window-title')
      ?.focus();
    pointerIdRef.current = event.pointerId;
    grabOffsetRef.current = {
      x: event.clientX - position.x,
      y: event.clientY - position.y,
    };
    grabPositionRef.current = position;
    setDragging(true);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    // Alt+Arrow is the browser's history. Shift is ours - it is the coarse
    // step below - which is why it is not one of the modifiers this asks about.
    if (hasCommandModifier(event)) return;
    const step = event.shiftKey
      ? MOVABLE_WINDOW_NUDGE_COARSE_PX
      : MOVABLE_WINDOW_NUDGE_PX;
    const delta =
      event.key === 'ArrowLeft'
        ? { x: -step, y: 0 }
        : event.key === 'ArrowRight'
          ? { x: step, y: 0 }
          : event.key === 'ArrowUp'
            ? { x: 0, y: -step }
            : event.key === 'ArrowDown'
              ? { x: 0, y: step }
              : null;
    if (delta === null) return;
    event.preventDefault();
    const next = clampPosition(
      { x: position.x + delta.x, y: position.y + delta.y },
      bounds
    );
    // A press pinned against a bound moves nothing, so it starts nothing.
    if (samePosition(next, position)) return;
    nudgingRef.current = true;
    moveTo(next);
  };

  /**
   * Ends a keyboard nudge, once.
   *
   * Blur as well as keyup: a key held while focus moves away delivers its
   * keyup to whatever took the focus, so this is the only release the title
   * bar ever sees for it.
   */
  const endNudge = () => {
    if (!nudgingRef.current) return;
    nudgingRef.current = false;
    onMoveEndRef.current?.(positionRef.current);
  };

  const onKeyUp = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (hasCommandModifier(event)) return;
    if (!NUDGE_KEYS.has(event.key)) return;
    endNudge();
  };

  const toggleMinimized = () => {
    const next = !minimized;
    if (props.minimized === undefined) setOwnMinimized(next);
    props.onMinimizeChange?.(next);
  };

  const windowName =
    props.ariaLabel ??
    (typeof props.title === 'string' ? props.title : undefined);

  const style: CSSProperties = {
    transform: `translate(${position.x}px, ${position.y}px)`,
  };
  if (props.width !== undefined) style.width = props.width;

  return (
    <div
      className={joinClassNames(
        'kglab-movable-window',
        minimized ? 'kglab-movable-window--minimized' : undefined,
        dragging ? 'kglab-movable-window--dragging' : undefined,
        disabled ? 'kglab-movable-window--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-movable-window"
      data-x={position.x}
      data-y={position.y}
      role="dialog"
      aria-label={windowName}
      style={style}
    >
      <div
        className="kglab-movable-window-title-bar"
        data-testid="kglab-movable-window-title-bar"
        // A gesture is press-and-hold by construction, and the platform reads a
        // held or right press as a request for its own menu. The menu takes the
        // pointer and keeps the release that would have ended the gesture.
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={onPointerDown}
      >
        {/*
          The drag handle is the title text, not the whole bar. The bar holds
          the minimize and close buttons, and a focusable role="button" wrapping
          them would nest interactive controls; dragging still works anywhere on
          the bar because pointerdown lives one level up.
        */}
        <span
          className="kglab-movable-window-title"
          data-testid="kglab-movable-window-handle"
          role="button"
          aria-label={`Move ${windowName ?? 'window'}`}
          aria-disabled={disabled ? true : undefined}
          tabIndex={disabled ? undefined : 0}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onBlur={endNudge}
        >
          {props.title}
        </span>
        <span className="kglab-movable-window-actions">
          {showMinimize ? (
            <button
              type="button"
              className="kglab-movable-window-button kglab-movable-window-button--minimize"
              data-testid="kglab-movable-window-minimize"
              aria-label={minimized ? restoreLabel : minimizeLabel}
              aria-expanded={!minimized}
              disabled={disabled}
              // The bar is a drag surface; without this, pressing a button
              // starts a drag that follows the pointer off the button.
              onPointerDown={(event) => event.stopPropagation()}
              onClick={toggleMinimized}
            >
              <span aria-hidden="true">{minimized ? '▢' : '—'}</span>
            </button>
          ) : null}
          {showClose ? (
            <button
              type="button"
              className="kglab-movable-window-button kglab-movable-window-button--close"
              data-testid="kglab-movable-window-close"
              aria-label={closeLabel}
              disabled={disabled}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => props.onClose?.()}
            >
              <span aria-hidden="true">✕</span>
            </button>
          ) : null}
        </span>
      </div>
      {minimized ? null : (
        <div
          className="kglab-movable-window-body"
          data-testid="kglab-movable-window-body"
        >
          {props.children}
        </div>
      )}
    </div>
  );
}
