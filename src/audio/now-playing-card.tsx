import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import {
  formatTransportTime,
  type AudioTransportTone,
} from './audio-transport.tsx';
import './now-playing-card.css';

export type NowPlayingStatusTone = AudioTransportTone;

/**
 * Presentational "what is playing right now" card, sibling to `AudioTransport`.
 * Cover art is nullable by design: a timeline entry without art is normal, not
 * an error state.
 */
export function NowPlayingCard(props: {
  title: ReactNode;
  artist?: ReactNode;
  coverArtUrl?: string | null;
  coverArtAlt?: string;
  coverArtPlaceholder?: ReactNode;
  elapsedMs?: number;
  /** `null` or omitted for a live or not-yet-known duration. */
  durationMs?: number | null;
  upNext?: ReactNode;
  upNextLabel?: string;
  status?: ReactNode;
  statusTone?: NowPlayingStatusTone;
  label?: string;
  className?: string;
}) {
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
  const showTiming = props.elapsedMs !== undefined || durationMs !== null;
  const elapsedText = formatTransportTime(position);
  const remainingText =
    durationMs === null ? null : formatTransportTime(durationMs - position);

  return (
    <article
      className={joinClassNames('kglab-now-playing', props.className)}
      aria-label={props.label ?? 'Now playing'}
    >
      <div className="kglab-now-playing-cover">
        {props.coverArtUrl ? (
          <img
            className="kglab-now-playing-cover-image"
            src={props.coverArtUrl}
            alt={props.coverArtAlt ?? ''}
          />
        ) : (
          <span
            className="kglab-now-playing-cover-placeholder"
            aria-hidden="true"
          >
            {props.coverArtPlaceholder ?? '♪'}
          </span>
        )}
      </div>
      <div className="kglab-now-playing-body">
        <p className="kglab-now-playing-title" {...titleAttribute(props.title)}>
          {props.title}
        </p>
        {props.artist != null ? (
          <p
            className="kglab-now-playing-artist"
            {...titleAttribute(props.artist)}
          >
            {props.artist}
          </p>
        ) : null}
        {showTiming ? (
          <p
            className="kglab-now-playing-timing"
            aria-label={
              remainingText === null
                ? `${elapsedText} elapsed`
                : `${elapsedText} elapsed, ${remainingText} remaining`
            }
          >
            <span className="kglab-now-playing-elapsed">{elapsedText}</span>
            <span className="kglab-now-playing-remaining">
              {remainingText === null ? '--:--' : `-${remainingText}`}
            </span>
          </p>
        ) : null}
        {props.upNext != null ? (
          <p className="kglab-now-playing-up-next">
            <span className="kglab-now-playing-up-next-label">
              {props.upNextLabel ?? 'Up next'}
            </span>
            <span
              className="kglab-now-playing-up-next-value"
              {...titleAttribute(props.upNext)}
            >
              {props.upNext}
            </span>
          </p>
        ) : null}
      </div>
      {/* Rendered even when empty so the live region exists before a status
          arrives; CSS hides it while it has no content. */}
      <p
        className={joinClassNames(
          'kglab-now-playing-status',
          `kglab-now-playing-status-${props.statusTone ?? 'info'}`
        )}
        aria-live="polite"
      >
        {props.status}
      </p>
    </article>
  );
}

/** Truncated text keeps its full value in a tooltip when it is plain text. */
function titleAttribute(value: ReactNode) {
  return typeof value === 'string' ? { title: value } : {};
}
