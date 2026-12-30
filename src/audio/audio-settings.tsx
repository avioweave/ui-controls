import type { ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import {
  AUDIO_CHANNEL_LABELS,
  definedAudioChannels,
  readAudioChannel,
  type AudioSettingsChannel,
  type AudioSettingsValue,
} from './audio-settings-channels.ts';
import {
  formatVolumePercent,
  VolumeSlider,
} from '../internal/volume-slider.tsx';
import '../form/form.css';
import './audio-settings.css';

export type { AudioSettingsChannel, AudioSettingsValue };

const DEFAULT_CHANNEL_HINTS: Record<AudioSettingsChannel, string> = {
  master: 'Scales every other channel; turning it off silences the game.',
  music: 'Shared across every mini-game so players only set it once.',
  ambient: 'Background beds and room tone, separate from the score.',
  sfx: 'Keep effects separate from music for quieter browsers or streams.',
  ui: 'Clicks, toggles, and other interface feedback.',
};

/**
 * Comma-separated per-channel summary in canonical order, listing only the
 * channels the value defines. A value with just `music` and `sfx` reads exactly
 * as it did before the other channels existed.
 */
export function formatAudioSettingsSummary(value: AudioSettingsValue) {
  return definedAudioChannels(value)
    .map((channel) => {
      const pair = readAudioChannel(value, channel);
      return formatChannelSummary(
        AUDIO_CHANNEL_LABELS[channel],
        pair?.enabled ?? true,
        pair?.volume ?? 100
      );
    })
    .join(', ');
}

export function AudioSettingsFields(props: {
  value: AudioSettingsValue;
  onMusicEnabledChange: (value: boolean) => void;
  onMusicVolumeChange: (value: number) => void;
  onSfxEnabledChange: (value: boolean) => void;
  onSfxVolumeChange: (value: number) => void;
  /**
   * Which channels to render, in the order given. Defaults to every channel
   * `value` defines, so a caller that passes only the four original fields
   * renders exactly the Music and SFX rows it always did.
   */
  channels?: AudioSettingsChannel[];
  onMasterEnabledChange?: (value: boolean) => void;
  onMasterVolumeChange?: (value: number) => void;
  onAmbientEnabledChange?: (value: boolean) => void;
  onAmbientVolumeChange?: (value: number) => void;
  onUiEnabledChange?: (value: boolean) => void;
  onUiVolumeChange?: (value: number) => void;
  title?: ReactNode;
  copy?: ReactNode;
  className?: string;
  musicLabel?: string;
  musicHint?: ReactNode;
  sfxLabel?: string;
  sfxHint?: ReactNode;
  masterLabel?: string;
  masterHint?: ReactNode;
  ambientLabel?: string;
  ambientHint?: ReactNode;
  uiLabel?: string;
  uiHint?: ReactNode;
  summaryPrefix?: string;
  volumeLabel?: string;
}) {
  const title = props.title ?? 'Audio preferences';
  const channels = props.channels ?? definedAudioChannels(props.value);
  const hasMaster = channels.includes('master');

  const renderRow = (channel: AudioSettingsChannel) => {
    const pair = readAudioChannel(props.value, channel);
    const checked = pair?.enabled ?? true;
    const onCheckedChange = CHANNEL_ENABLED_PROP[channel];
    const onVolumeChange = CHANNEL_VOLUME_PROP[channel];
    return (
      <AudioSettingsRow
        key={channel}
        channel={channel}
        label={
          props[CHANNEL_LABEL_PROP[channel]] ?? AUDIO_CHANNEL_LABELS[channel]
        }
        checked={checked}
        volume={pair?.volume ?? 100}
        hint={
          props[CHANNEL_HINT_PROP[channel]] ?? DEFAULT_CHANNEL_HINTS[channel]
        }
        {...(props.volumeLabel !== undefined
          ? { volumeLabel: props.volumeLabel }
          : {})}
        onCheckedChange={props[onCheckedChange] ?? noop}
        onVolumeChange={props[onVolumeChange] ?? noop}
      />
    );
  };

  return (
    <section
      className={joinClassNames('kglab-audio-settings', props.className)}
      aria-label={typeof title === 'string' ? title : 'Audio preferences'}
    >
      <header className="kglab-audio-settings-header">
        <strong className="kglab-audio-settings-title">{title}</strong>
        {props.copy ? (
          <p className="kglab-audio-settings-copy">{props.copy}</p>
        ) : null}
      </header>
      {hasMaster ? (
        <div className="kglab-audio-settings-master">{renderRow('master')}</div>
      ) : null}
      <div className="kglab-audio-settings-grid">
        {channels
          .filter((channel) => channel !== 'master')
          .map((channel) => renderRow(channel))}
      </div>
      <p className="kglab-audio-settings-summary">
        {props.summaryPrefix ?? 'Current preference:'}{' '}
        {formatAudioSettingsSummary(props.value)}.
      </p>
    </section>
  );
}

/** Shared no-op for a rendered channel whose handler the caller omitted. */
function noop(): void {
  // Read-only channel: rendered for context, not editable.
}

const CHANNEL_ENABLED_PROP = {
  master: 'onMasterEnabledChange',
  music: 'onMusicEnabledChange',
  ambient: 'onAmbientEnabledChange',
  sfx: 'onSfxEnabledChange',
  ui: 'onUiEnabledChange',
} as const satisfies Record<AudioSettingsChannel, string>;

const CHANNEL_VOLUME_PROP = {
  master: 'onMasterVolumeChange',
  music: 'onMusicVolumeChange',
  ambient: 'onAmbientVolumeChange',
  sfx: 'onSfxVolumeChange',
  ui: 'onUiVolumeChange',
} as const satisfies Record<AudioSettingsChannel, string>;

const CHANNEL_LABEL_PROP = {
  master: 'masterLabel',
  music: 'musicLabel',
  ambient: 'ambientLabel',
  sfx: 'sfxLabel',
  ui: 'uiLabel',
} as const satisfies Record<AudioSettingsChannel, string>;

const CHANNEL_HINT_PROP = {
  master: 'masterHint',
  music: 'musicHint',
  ambient: 'ambientHint',
  sfx: 'sfxHint',
  ui: 'uiHint',
} as const satisfies Record<AudioSettingsChannel, string>;

function AudioSettingsRow(props: {
  channel: AudioSettingsChannel;
  label: string;
  checked: boolean;
  volume: number;
  hint: ReactNode;
  volumeLabel?: string;
  onCheckedChange: (value: boolean) => void;
  onVolumeChange: (value: number) => void;
}) {
  const percent = props.volume;

  return (
    <div
      className="kglab-audio-settings-row"
      data-audio-channel={props.channel}
    >
      <label className="kglab-audio-settings-toggle">
        <span className="kglab-audio-settings-toggle-label">
          <input
            className="kglab-audio-settings-checkbox"
            type="checkbox"
            checked={props.checked}
            onChange={(event) => props.onCheckedChange(event.target.checked)}
          />
          <span>{props.label}</span>
        </span>
        <span className="kglab-audio-settings-hint">{props.hint}</span>
      </label>
      <label className="kglab-audio-settings-volume">
        <span className="kglab-audio-settings-volume-label">
          {props.volumeLabel ?? 'Volume'} {formatVolumePercent(percent)}
        </span>
        <VolumeSlider
          volume={props.volume}
          onVolumeChange={props.onVolumeChange}
          disabled={!props.checked}
        />
      </label>
    </div>
  );
}

function formatChannelSummary(label: string, enabled: boolean, volume: number) {
  return enabled ? `${label} ${formatVolumePercent(volume)}` : `${label} off`;
}
