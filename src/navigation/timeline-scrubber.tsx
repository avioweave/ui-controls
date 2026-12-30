import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { inlineKeyStep } from '../internal/inline-direction.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { formatClockDuration } from '../utils/format-duration.ts';
import './timeline-scrubber.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { useGestureAbort } from '../internal/use-gesture-abort.ts';

export type TimelineMarker = {
  /** Position on the timeline, in milliseconds from the start. */
  atMs: number;
  /** Short description, shown in the preview and announced with the position. */
  label: string;
  /** Glyph or node drawn in the preview above the head. */
  icon?: ReactNode;
  /** Free-form grouping, exposed as `data-kind` for callers that style ticks. */
  kind?: string;
};

export type TimelineScrubberProps = {
  durationMs: number;
  positionMs: number;
  /** Commits a new position: pointer release, a click, or a keyboard step. */
  onSeek: (positionMs: number) => void;
  /** Fires continuously while dragging, before `onSeek` commits. */
  onScrub?: (positionMs: number) => void;
  markers?: readonly TimelineMarker[];
  /** Loaded-ahead extent, drawn behind the played fill. */
  bufferedMs?: number;
  /** Preview shown above the head while scrubbing. Defaults to the nearest marker. */
  renderPreview?: (positionMs: number) => ReactNode;
  /** Arrow-key step. Default 1000. */
  stepMs?: number;
  /** Page Up/Down step. Default 10x `stepMs`. */
  pageStepMs?: number;
  /** Hides the current/duration readout. */
  hideTimeLabels?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

/** Distance within which a marker is considered "at" a position, as a fraction of duration. */
const MARKER_SNAP_FRACTION = 0.02;

function clamp(value: number, max: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, value));
}

function nearestMarker(
  markers: readonly TimelineMarker[],
  positionMs: number,
  durationMs: number
): TimelineMarker | null {
  const tolerance = durationMs * MARKER_SNAP_FRACTION;
  let best: TimelineMarker | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const marker of markers) {
    const distance = Math.abs(marker.atMs - positionMs);
    if (distance <= tolerance && distance < bestDistance) {
      best = marker;
      bestDistance = distance;
    }
  }

  return best;
}

/** The keys that scrub, and so the keys whose release commits the scrub. */
const SCRUB_KEYS = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
]);

export function TimelineScrubber(props: TimelineScrubberProps) {
  const durationMs = Math.max(1, props.durationMs);
  const markers = props.markers ?? [];
  const stepMs = Math.max(1, props.stepMs ?? 1000);
  const pageStepMs = Math.max(1, props.pageStepMs ?? stepMs * 10);
  const disabled = props.disabled === true;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const [scrubMs, setScrubMs] = useState<number | null>(null);
  const scrubbing = scrubMs !== null;
  const scrubRef = useRef<number | null>(null);
  /**
   * Which input owns the scrub in progress.
   *
   * The pointer listeners go on the window while scrubbing, and a keyboard
   * scrub puts the component in the same state - so without this a click
   * anywhere else during a held arrow key would commit the keyboard's scrub
   * and then the keyup would commit it again.
   */
  const gestureRef = useRef<'pointer' | 'key' | null>(null);
  /**
   * The pointer that owns a pointer scrub, or null when none does.
   *
   * `gestureRef` says which *kind* of input is scrubbing; this says which
   * pointer. The move and release listeners are on the window, so every
   * pointer on the page reaches them - and a stray release there commits a
   * seek to wherever that other finger happened to be.
   */
  const pointerIdRef = useRef<number | null>(null);

  const onSeekRef = useRef(props.onSeek);
  const onScrubRef = useRef(props.onScrub);
  onSeekRef.current = props.onSeek;
  onScrubRef.current = props.onScrub;

  const committed = clamp(props.positionMs, durationMs);
  const displayed = scrubMs ?? committed;

  /**
   * Ends the scrub in progress and asks for the position it landed on.
   *
   * One exit for the pointer's release, the key's release, and focus leaving
   * with a key still down - a key held while focus moves away delivers its
   * keyup to whatever took the focus, so blur is the only release this
   * component ever sees for it.
   */
  const commit = useCallback(() => {
    const committedMs = scrubRef.current;
    gestureRef.current = null;
    pointerIdRef.current = null;
    scrubRef.current = null;
    setScrubMs(null);
    if (committedMs !== null) onSeekRef.current(committedMs);
  }, [onSeekRef]);

  /**
   * Abandons the scrub in progress and leaves the committed position alone.
   *
   * The difference from `commit` is the whole point of the gesture: nothing is
   * seeked, and the caller's preview is told to go back to where the playhead
   * actually is, because it has been following `onScrub` away from it.
   */
  const abandon = useCallback(() => {
    gestureRef.current = null;
    pointerIdRef.current = null;
    scrubRef.current = null;
    setScrubMs(null);
    onScrubRef.current?.(committed);
  }, [committed, onScrubRef]);

  useGestureAbort(scrubbing, abandon);

  const positionFromClientX = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (track === null) return 0;
      const rect = track.getBoundingClientRect();
      if (rect.width <= 0) return 0;
      const ratio = (clientX - rect.left) / rect.width;
      return clamp(ratio * durationMs, durationMs);
    },
    [durationMs]
  );

  // Drag continues outside the track, so move/up live on the window.
  useEffect(() => {
    if (!scrubbing || gestureRef.current !== 'pointer') return;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerIdRef.current) return;
      const next = positionFromClientX(event.clientX);
      scrubRef.current = next;
      setScrubMs(next);
      onScrubRef.current?.(next);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerIdRef.current) return;
      commit();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [scrubbing, positionFromClientX, commit]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    // A second finger landing mid-scrub is not a new scrub. Only a pointer
    // scrub blocks one: a pointer taking over from a held arrow key is a real
    // handover this control has always allowed.
    if (pointerIdRef.current !== null) return;
    // A scrub is a drag, and the labels either side of the track are the text
    // the press would otherwise start selecting. The track is focusable, so
    // the focus the default would have given it is taken back by hand.
    event.preventDefault();
    event.currentTarget.focus();
    const next = positionFromClientX(event.clientX);
    gestureRef.current = 'pointer';
    pointerIdRef.current = event.pointerId;
    scrubRef.current = next;
    setScrubMs(next);
    onScrubRef.current?.(next);
  };

  /**
   * A held key is one scrub, the same as a drag.
   *
   * OS auto-repeat delivers a run of keydowns with no keyup between them.
   * seeking on each of them asks the media element for a new position at
   * whatever rate the user's keyboard repeats at, which is the stutter the
   * pointer path already avoids by previewing during the drag and seeking
   * once on release. So the keyboard scrubs too, and commits at the keyup.
   */
  const scrubTo = (positionMs: number) => {
    const next = clamp(positionMs, durationMs);
    gestureRef.current = 'key';
    scrubRef.current = next;
    setScrubMs(next);
    onScrubRef.current?.(next);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    // Alt+Arrow is the browser's history, not a seek.
    if (hasCommandModifier(event)) return;

    // A key pressed mid-drag is a correction to the pointer's gesture, not a
    // gesture of its own: it steps from the committed position and seeks,
    // which is what it has always done. Only a keyboard-owned scrub steps
    // from the scrub in progress - a repeat that read the prop instead would
    // step from wherever the parent last rendered and stall against its own
    // uncommitted moves.
    const owned = gestureRef.current !== 'pointer';
    const from = owned ? (scrubRef.current ?? committed) : committed;
    const stepBy = (deltaMs: number) => {
      event.preventDefault();
      if (owned) return scrubTo(from + deltaMs);
      props.onSeek(clamp(from + deltaMs, durationMs));
    };

    // The track is drawn on the inline axis and its fill grows from the
    // inline start, so under `dir="rtl"` the thumb moves left as time moves
    // forward and `ArrowRight` has to seek backwards to follow it. The block
    // arrows and the page keys do not mirror, and `Home`/`End` stay pinned to
    // the ends of the timeline rather than to the ends of the track (#336).
    const inline = inlineKeyStep(event.key, trackRef.current);
    if (inline !== 0) return stepBy(inline * stepMs);

    switch (event.key) {
      case 'ArrowDown':
        return stepBy(-stepMs);
      case 'ArrowUp':
        return stepBy(stepMs);
      case 'PageDown':
        return stepBy(-pageStepMs);
      case 'PageUp':
        return stepBy(pageStepMs);
      case 'Home':
        event.preventDefault();
        return owned ? scrubTo(0) : props.onSeek(0);
      case 'End':
        event.preventDefault();
        return owned ? scrubTo(durationMs) : props.onSeek(durationMs);
      default:
        return;
    }
  };

  const onKeyUp = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (hasCommandModifier(event)) return;
    if (gestureRef.current !== 'key' || !SCRUB_KEYS.has(event.key)) return;
    commit();
  };

  const percent = (displayed / durationMs) * 100;
  const bufferedPercent =
    props.bufferedMs === undefined
      ? null
      : (clamp(props.bufferedMs, durationMs) / durationMs) * 100;

  const marker = nearestMarker(markers, displayed, durationMs);
  const label = props.ariaLabel ?? 'Timeline';
  const clock = formatClockDuration(displayed);
  const valueText = marker === null ? clock : `${clock}, ${marker.label}`;
  // A caller-supplied renderer owns the preview outright: returning null opts out
  // rather than falling back to the marker.
  const preview =
    props.renderPreview !== undefined
      ? props.renderPreview(displayed)
      : (marker?.icon ?? marker?.label);

  return (
    <div
      className={joinClassNames(
        'kglab-timeline-scrubber',
        disabled ? 'kglab-timeline-scrubber--disabled' : undefined,
        scrubbing ? 'kglab-timeline-scrubber--scrubbing' : undefined,
        props.className
      )}
      data-testid="kglab-timeline-scrubber"
    >
      <div
        ref={trackRef}
        className="kglab-timeline-scrubber-track"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={durationMs}
        aria-valuenow={Math.round(displayed)}
        aria-valuetext={valueText}
        aria-disabled={disabled || undefined}
        // A gesture is press-and-hold by construction, and the platform reads a
        // held or right press as a request for its own menu. The menu takes the
        // pointer and keeps the release that would have ended the gesture.
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={() => {
          if (gestureRef.current === 'key') commit();
        }}
      >
        {bufferedPercent !== null && (
          <span
            className="kglab-timeline-scrubber-buffered"
            style={{ width: `${bufferedPercent}%` }}
          />
        )}
        <span
          className="kglab-timeline-scrubber-played"
          style={{ width: `${percent}%` }}
        />
        {markers.map((entry, index) => (
          <span
            key={`${entry.atMs}-${index}`}
            className="kglab-timeline-scrubber-marker"
            data-kind={entry.kind}
            title={entry.label}
            aria-hidden="true"
            style={{
              left: `${(clamp(entry.atMs, durationMs) / durationMs) * 100}%`,
            }}
          />
        ))}
        <span
          className="kglab-timeline-scrubber-head"
          aria-hidden="true"
          style={{ left: `${percent}%` }}
        />
        {/* Not a status region. The preview follows the pointer, so a live one
            would announce a position per move - and the slider above it already
            publishes the same clock and marker as aria-valuetext, which
            assistive technology reads at its own pace. */}
        {scrubbing && preview !== undefined && preview !== null && (
          <span
            className="kglab-timeline-scrubber-preview"
            aria-hidden="true"
            style={{ left: `${percent}%` }}
          >
            {preview}
          </span>
        )}
      </div>
      {props.hideTimeLabels !== true && (
        <div className="kglab-timeline-scrubber-times">
          <span className="kglab-timeline-scrubber-time">{clock}</span>
          <span className="kglab-timeline-scrubber-time">
            {formatClockDuration(durationMs)}
          </span>
        </div>
      )}
    </div>
  );
}
