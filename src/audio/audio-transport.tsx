import type { ChangeEvent, CSSProperties, ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import {
  formatVolumePercent,
  VolumeSlider,
} from '../internal/volume-slider.tsx';
import { IconButton } from '../layout/icon-button.tsx';
import { ProgressBar } from '../layout/progress-bar.tsx';
import { formatClockDuration } from '../utils/format-duration.ts';
import '../form/form.css';
import './audio-transport.css';

export type AudioTransportTone = 'info' | 'warning' | 'danger';

const UNKNOWN_TIME = '--:--';

/** `formatClockDuration` rounds up; a transport reads the second it is in. */
export function formatTransportTime(positionMs: number | null | undefined) {
  if (positionMs === null || positionMs === undefined) return UNKNOWN_TIME;
  if (!Number.isFinite(positionMs)) return UNKNOWN_TIME;
  return formatClockDuration(Math.floor(Math.max(0, positionMs) / 1000) * 1000);
}

/**
 * Presentational transport bar: it renders playback state and emits intent.
 * The media element, autoplay policy and timeline math stay with the consumer,
 * so one control serves both a synchronized radio timeline and an on-demand
 * player.
 */
export function AudioTransport(props: {
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop?: () => void;
  elapsedMs?: number;
  /** `null` or omitted for a live or not-yet-known duration. */
  durationMs?: number | null;
  /** Providing a handler makes the progress bar a seekable slider. */
  onSeek?: (positionMs: number) => void;
  /** 0-100, matching `AudioSettingsFields`. */
  volume?: number;
  onVolumeChange?: (volume: number) => void;
  muted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  title?: ReactNode;
  status?: ReactNode;
  statusTone?: AudioTransportTone;
  disabled?: boolean;
  /** Renders an indeterminate progress bar while the consumer buffers. */
  buffering?: boolean;
  label?: string;
  playLabel?: string;
  pauseLabel?: string;
  stopLabel?: string;
  seekLabel?: string;
  volumeLabel?: string;
  muteLabel?: string;
  unmuteLabel?: string;
  className?: string;
}) {
  const disabled = props.disabled ?? false;
  const buffering = props.buffering ?? false;
  const durationMs =
    props.durationMs !== null &&
    props.durationMs !== undefined &&
    Number.isFinite(props.durationMs) &&
    props.durationMs > 0
      ? props.durationMs
      : null;
  const elapsedMs = Math.max(0, props.elapsedMs ?? 0);
  const position =
    durationMs === null ? elapsedMs : Math.min(elapsedMs, durationMs);
  const seekable = props.onSeek !== undefined && durationMs !== null;
  const seekLabel = props.seekLabel ?? 'Seek';
  const volumeLabel = props.volumeLabel ?? 'Volume';
  const elapsedText = formatTransportTime(position);
  const durationText = formatTransportTime(durationMs);
  const timeSummary = `${elapsedText} of ${durationMs === null ? 'unknown duration' : durationText}`;
  const onSeek = props.onSeek;
  const onVolumeChange = props.onVolumeChange;
  const onMutedChange = props.onMutedChange;

  const handleSeek = (event: ChangeEvent<HTMLInputElement>) => {
    onSeek?.(Number(event.target.value));
  };

  return (
    <section
      className={joinClassNames(
        'kglab-audio-transport',
        buffering ? 'kglab-audio-transport-buffering' : undefined,
        props.className
      )}
      aria-label={props.label ?? 'Audio transport'}
    >
      {props.title != null ? (
        <p className="kglab-audio-transport-title">{props.title}</p>
      ) : null}
      <div className="kglab-audio-transport-controls">
        <IconButton
          ariaLabel={
            props.playing
              ? (props.pauseLabel ?? 'Pause')
              : (props.playLabel ?? 'Play')
          }
          variant="primary"
          disabled={disabled}
          onClick={props.playing ? props.onPause : props.onPlay}
        >
          <span aria-hidden="true">{props.playing ? '⏸' : '▶'}</span>
        </IconButton>
        {props.onStop !== undefined ? (
          <IconButton
            ariaLabel={props.stopLabel ?? 'Stop'}
            disabled={disabled}
            onClick={props.onStop}
          >
            <span aria-hidden="true">⏹</span>
          </IconButton>
        ) : null}
        <span className="kglab-audio-transport-time">
          <span className="kglab-audio-transport-elapsed">{elapsedText}</span>
          <span className="kglab-audio-transport-separator" aria-hidden="true">
            /
          </span>
          <span className="kglab-audio-transport-duration">{durationText}</span>
        </span>
        <div className="kglab-audio-transport-progress">
          {seekable ? (
            <input
              className="kglab-slider kglab-audio-transport-seek"
              type="range"
              min={0}
              max={durationMs}
              step={1000}
              value={position}
              disabled={disabled}
              aria-label={seekLabel}
              aria-valuetext={timeSummary}
              onChange={handleSeek}
              style={
                {
                  '--kglab-slider-fill': `${(position / durationMs) * 100}%`,
                } as CSSProperties
              }
            />
          ) : (
            <ProgressBar
              value={position}
              max={durationMs ?? 1}
              ariaLabel={seekLabel}
              variant="primary"
              size="sm"
              {...(buffering || durationMs === null
                ? { indeterminate: true }
                : {})}
            />
          )}
        </div>
        {onMutedChange !== undefined ? (
          <IconButton
            ariaLabel={
              props.muted
                ? (props.unmuteLabel ?? 'Unmute')
                : (props.muteLabel ?? 'Mute')
            }
            disabled={disabled}
            onClick={() => onMutedChange(!props.muted)}
          >
            <span aria-hidden="true">{props.muted ? '🔇' : '🔊'}</span>
          </IconButton>
        ) : null}
        {onVolumeChange !== undefined ? (
          <label className="kglab-audio-transport-volume">
            <span className="kglab-audio-transport-volume-label">
              {volumeLabel} {formatVolumePercent(props.volume ?? 100)}
            </span>
            <VolumeSlider
              volume={props.volume ?? 100}
              onVolumeChange={onVolumeChange}
              disabled={disabled || (props.muted ?? false)}
            />
          </label>
        ) : null}
      </div>
      {/* Only the status is live; announcing the clock every second would
          bury anything a screen-reader user actually needs to hear. */}
      <p
        className={joinClassNames(
          'kglab-audio-transport-status',
          `kglab-audio-transport-status-${props.statusTone ?? 'info'}`
        )}
        aria-live="polite"
      >
        {props.status}
      </p>
    </section>
  );
}
