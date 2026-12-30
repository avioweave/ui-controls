import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { clampFinite } from '../internal/gauge-math.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useGestureAbort } from '../internal/use-gesture-abort.ts';
import './camera-controls.css';

export type CameraState = {
  /** Horizontal orbit angle in degrees. */
  orbitDeg: number;
  /** Vertical tilt angle in degrees, clamped to [-90, 90]. */
  tiltDeg: number;
  /** Zoom level as a multiplier. 1 is default. */
  zoom: number;
  /** Horizontal pan offset in pixels. */
  panX: number;
  /** Vertical pan offset in pixels. */
  panY: number;
};

export type CameraControlsProps = {
  /** Current camera state. */
  camera: CameraState;
  /** Called when any camera value changes. */
  onChange: (camera: CameraState) => void;
  /** Degrees per orbit button press. Default 15. */
  orbitStep?: number;
  /** Degrees per tilt button press. Default 10. */
  tiltStep?: number;
  /** Zoom multiplier per step. Default 0.1. */
  zoomStep?: number;
  /** Pixels per pan button press. Default 20. */
  panStep?: number;
  /** Minimum zoom level. Default 0.1. */
  minZoom?: number;
  /** Maximum zoom level. Default 5. */
  maxZoom?: number;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

export const DEFAULT_CAMERA: CameraState = {
  orbitDeg: 0,
  tiltDeg: 0,
  zoom: 1,
  panX: 0,
  panY: 0,
};

function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function clampTilt(deg: number): number {
  return Math.max(-90, Math.min(90, deg));
}

export function CameraControls(props: CameraControlsProps) {
  const {
    camera: rawCamera,
    onChange,
    orbitStep = 15,
    tiltStep = 10,
    zoomStep = 0.1,
    panStep = 20,
    minZoom: rawMinZoom = 0.1,
    maxZoom: rawMaxZoom = 5,
    disabled = false,
  } = props;

  const minZoom = Math.min(rawMinZoom, rawMaxZoom);
  const maxZoom = Math.max(rawMinZoom, rawMaxZoom);

  const camera: CameraState = {
    orbitDeg: clampFinite(rawCamera.orbitDeg, 0),
    tiltDeg: clampFinite(rawCamera.tiltDeg, 0),
    zoom: clampFinite(rawCamera.zoom, 1),
    panX: clampFinite(rawCamera.panX, 0),
    panY: clampFinite(rawCamera.panY, 0),
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{
    /**
     * The pointer that owns the drag.
     *
     * Capture routes this pointer to the container; it does nothing about the
     * next one, whose pointerdown lands on the same element and runs the same
     * handler. Without the id, a second finger restarts the drag from its own
     * origin and its release ends a drag the first finger is still holding.
     */
    pointerId: number;
    mode: 'orbit' | 'pan';
    startX: number;
    startY: number;
    startOrbit: number;
    startTilt: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);

  const orbit = useCallback(
    (delta: number) => {
      onChange({
        ...camera,
        orbitDeg: normalizeAngle(camera.orbitDeg + delta),
      });
    },
    [camera, onChange]
  );

  const tilt = useCallback(
    (delta: number) => {
      onChange({
        ...camera,
        tiltDeg: clampTilt(camera.tiltDeg + delta),
      });
    },
    [camera, onChange]
  );

  const zoom = useCallback(
    (delta: number) => {
      onChange({
        ...camera,
        zoom: Math.max(minZoom, Math.min(maxZoom, camera.zoom + delta)),
      });
    },
    [camera, onChange, minZoom, maxZoom]
  );

  const pan = useCallback(
    (dx: number, dy: number) => {
      onChange({
        ...camera,
        panX: camera.panX + dx,
        panY: camera.panY + dy,
      });
    },
    [camera, onChange]
  );

  const reset = useCallback(() => {
    onChange({ ...DEFAULT_CAMERA });
  }, [onChange]);

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      if ((e.target as HTMLElement).closest('button') !== null) return;
      if (dragging !== null) return;
      // An orbit is a drag: its press must not also start a text selection,
      // which the capture below would then paint over the page. Nothing here
      // is focusable, so there is no focus to hand back.
      e.preventDefault();
      const mode = e.shiftKey ? 'pan' : 'orbit';
      setDragging({
        pointerId: e.pointerId,
        mode,
        startX: e.clientX,
        startY: e.clientY,
        startOrbit: camera.orbitDeg,
        startTilt: camera.tiltDeg,
        startPanX: camera.panX,
        startPanY: camera.panY,
      });
      containerRef.current?.setPointerCapture(e.pointerId);
    },
    [disabled, camera, dragging]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerId !== dragging?.pointerId) return;
      const dx = e.clientX - dragging.startX;
      const dy = e.clientY - dragging.startY;
      if (dragging.mode === 'orbit') {
        onChange({
          ...camera,
          orbitDeg: normalizeAngle(dragging.startOrbit + dx * 0.5),
          tiltDeg: clampTilt(dragging.startTilt - dy * 0.5),
        });
      } else {
        onChange({
          ...camera,
          panX: dragging.startPanX + dx,
          panY: dragging.startPanY + dy,
        });
      }
    },
    [dragging, camera, onChange]
  );

  const handlePointerUp = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerId !== dragging?.pointerId) return;
      setDragging(null);
    },
    [dragging]
  );

  // The shot the drag started from is already written down, because the move
  // handler works from it rather than from the last frame. Escape is that
  // snapshot put back.
  useGestureAbort(dragging !== null, () => {
    if (dragging === null) return;
    const container = containerRef.current;
    if (container?.hasPointerCapture(dragging.pointerId) === true) {
      container.releasePointerCapture(dragging.pointerId);
    }
    onChange({
      ...camera,
      orbitDeg: dragging.startOrbit,
      tiltDeg: dragging.startTilt,
      panX: dragging.startPanX,
      panY: dragging.startPanY,
    });
    setDragging(null);
  });

  useEffect(() => {
    const el = containerRef.current;
    if (el === null) return;
    const onWheel = (e: globalThis.WheelEvent) => {
      if (disabled) return;
      e.preventDefault();
      zoom(e.deltaY > 0 ? -zoomStep : zoomStep);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [disabled, zoomStep, zoom]);

  const zoomPercent = Math.round(camera.zoom * 100);

  return (
    <div
      ref={containerRef}
      className={joinClassNames(
        'kglab-camera-controls',
        dragging !== null ? 'is-dragging' : undefined,
        disabled ? 'kglab-camera-controls--disabled' : undefined,
        props.className
      )}
      data-testid="kglab-camera-controls"
      role="group"
      aria-label={props.ariaLabel ?? 'Camera controls'}
      aria-disabled={disabled || undefined}
      // A gesture is press-and-hold by construction, and the platform reads a
      // held or right press as a request for its own menu. The menu takes the
      // pointer and keeps the release that would have ended the gesture.
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onLostPointerCapture={handlePointerUp}
    >
      <div
        className="kglab-camera-controls-orbit"
        data-testid="kglab-camera-controls-orbit"
      >
        <button
          type="button"
          className="kglab-camera-controls-btn"
          aria-label="Orbit left"
          disabled={disabled}
          onClick={() => orbit(-orbitStep)}
        >
          &#x25C0;
        </button>
        <div className="kglab-camera-controls-tilt">
          <button
            type="button"
            className="kglab-camera-controls-btn"
            aria-label="Tilt up"
            disabled={disabled}
            onClick={() => tilt(tiltStep)}
          >
            &#x25B2;
          </button>
          <span
            className="kglab-camera-controls-readout"
            data-testid="kglab-camera-controls-readout"
          >
            {Math.round(camera.orbitDeg)}&deg; / {Math.round(camera.tiltDeg)}
            &deg;
          </span>
          <button
            type="button"
            className="kglab-camera-controls-btn"
            aria-label="Tilt down"
            disabled={disabled}
            onClick={() => tilt(-tiltStep)}
          >
            &#x25BC;
          </button>
        </div>
        <button
          type="button"
          className="kglab-camera-controls-btn"
          aria-label="Orbit right"
          disabled={disabled}
          onClick={() => orbit(orbitStep)}
        >
          &#x25B6;
        </button>
      </div>

      <div
        className="kglab-camera-controls-zoom"
        data-testid="kglab-camera-controls-zoom"
      >
        <button
          type="button"
          className="kglab-camera-controls-btn"
          aria-label="Zoom out"
          aria-disabled={disabled || camera.zoom <= minZoom || undefined}
          onClick={() => {
            if (disabled || camera.zoom <= minZoom) return;
            zoom(-zoomStep);
          }}
        >
          &minus;
        </button>
        <span className="kglab-camera-controls-zoom-label">{zoomPercent}%</span>
        <button
          type="button"
          className="kglab-camera-controls-btn"
          aria-label="Zoom in"
          aria-disabled={disabled || camera.zoom >= maxZoom || undefined}
          onClick={() => {
            if (disabled || camera.zoom >= maxZoom) return;
            zoom(zoomStep);
          }}
        >
          +
        </button>
      </div>

      <div
        className="kglab-camera-controls-pan"
        data-testid="kglab-camera-controls-pan"
      >
        <button
          type="button"
          className="kglab-camera-controls-btn"
          aria-label="Pan left"
          disabled={disabled}
          onClick={() => pan(-panStep, 0)}
        >
          &#x25C0;
        </button>
        <div className="kglab-camera-controls-pan-vert">
          <button
            type="button"
            className="kglab-camera-controls-btn"
            aria-label="Pan up"
            disabled={disabled}
            onClick={() => pan(0, -panStep)}
          >
            &#x25B2;
          </button>
          <button
            type="button"
            className="kglab-camera-controls-btn kglab-camera-controls-reset"
            aria-label="Reset camera"
            disabled={disabled}
            onClick={reset}
            data-testid="kglab-camera-controls-reset"
          >
            &#x21BA;
          </button>
          <button
            type="button"
            className="kglab-camera-controls-btn"
            aria-label="Pan down"
            disabled={disabled}
            onClick={() => pan(0, panStep)}
          >
            &#x25BC;
          </button>
        </div>
        <button
          type="button"
          className="kglab-camera-controls-btn"
          aria-label="Pan right"
          disabled={disabled}
          onClick={() => pan(panStep, 0)}
        >
          &#x25B6;
        </button>
      </div>
    </div>
  );
}
