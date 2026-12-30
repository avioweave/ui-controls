import { memo, useEffect, useState, type CSSProperties } from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './spotlight.css';

export type SpotlightMode = 'brief' | 'persistent';
export type SpotlightShape = 'circle' | 'square';

export const SPOTLIGHT_DURATION_MS = 1600;

export type SpotlightProps = {
  /** Centre of the area to call out, relative to the positioned ancestor. */
  x: number | string;
  y: number | string;
  /** Width of the item being called out; also the diameter when circular. */
  size: number | string;
  /** Height, when the item is not square. Defaults to `size`. */
  height?: number | string;
  shape?: SpotlightShape;
  /** `brief` clears itself after `durationMs`; `persistent` stays until unmounted. */
  mode?: SpotlightMode;
  /** Brief-mode lifetime. Anything below 1ms never clears, same as persistent. */
  durationMs?: number;
  /** Replays a brief cue that lands on the coordinates it already showed. */
  triggerKey?: number | string;
  /** Dims everything outside the callout. */
  dim?: boolean;
  /** Announced politely; the cue is silent to a screen reader without it. */
  label?: string;
  /** Called when a brief cue clears, not when the element unmounts. */
  onDone?: () => void;
  className?: string;
};

const toLength = (value: number | string) =>
  typeof value === 'number' ? `${value}px` : value;

/*
 * Draws attention to a spot without taking it: every layer is inert, so hover
 * and click still reach whatever sits underneath.
 *
 * Coordinates are physical rather than logical. They normally come from a
 * measured box (`offsetLeft`, `getBoundingClientRect`), which is physical in
 * both directions, so mirroring them under RTL would move the cue off target.
 */
export const Spotlight = memo(function Spotlight(props: SpotlightProps) {
  const {
    x,
    y,
    size,
    height,
    label,
    triggerKey,
    shape = 'circle',
    mode = 'brief',
    durationMs = SPOTLIGHT_DURATION_MS,
    dim = true,
  } = props;
  const onDoneRef = useLatestRef(props.onDone);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    setCleared(false);

    if (mode === 'persistent' || durationMs < 1) return;

    const timerId = globalThis.setTimeout(() => {
      setCleared(true);
      onDoneRef.current?.();
    }, durationMs);

    return () => {
      globalThis.clearTimeout(timerId);
    };
  }, [durationMs, mode, onDoneRef, triggerKey, x, y]);

  if (cleared) return null;

  const width = toLength(size);
  const style = {
    // Inline rather than only in the stylesheet: staying out of the way of the
    // pointer is a contract of this control, not a themeable detail.
    pointerEvents: 'none',
    '--kglab-spotlight-x': toLength(x),
    '--kglab-spotlight-y': toLength(y),
    '--kglab-spotlight-width': width,
    '--kglab-spotlight-height': height === undefined ? width : toLength(height),
    '--kglab-spotlight-radius': shape === 'circle' ? '50%' : '0.35rem',
  } as CSSProperties;

  return (
    <>
      {label ? (
        <span className="kglab-spotlight-label" role="status">
          {label}
        </span>
      ) : null}
      <div
        className={joinClassNames(
          'kglab-spotlight',
          `kglab-spotlight-${mode}`,
          props.className
        )}
        style={style}
        aria-hidden="true"
        data-kglab-spotlight={shape}
      >
        {dim ? <div className="kglab-spotlight-mask" /> : null}
        <div className="kglab-spotlight-ring" />
      </div>
    </>
  );
});
