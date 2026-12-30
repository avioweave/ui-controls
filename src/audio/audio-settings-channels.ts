import { clampAudioCueVolume, type AudioCueSettings } from './audio-cue.ts';

/**
 * Settings channels, in the order they are rendered and summarized. `master`
 * gates and scales the rest; the other four are independent.
 */
export const AUDIO_SETTINGS_CHANNELS = [
  'master',
  'music',
  'ambient',
  'sfx',
  'ui',
] as const;

export type AudioSettingsChannel = (typeof AUDIO_SETTINGS_CHANNELS)[number];

/** Default volume for each channel when nothing is stored. */
export const DEFAULT_AUDIO_CHANNEL_VOLUMES: Record<
  AudioSettingsChannel,
  number
> = {
  master: 100,
  music: 70,
  ambient: 60,
  sfx: 80,
  ui: 80,
};

/** Labels used by the fields and the summary. */
export const AUDIO_CHANNEL_LABELS: Record<AudioSettingsChannel, string> = {
  master: 'Master',
  music: 'Music',
  ambient: 'Ambient',
  sfx: 'SFX',
  ui: 'UI',
};

/**
 * `music` and `sfx` predate the other three and are always present on an
 * `AudioSettingsValue`. The rest are optional so existing callers keep working.
 */
export const REQUIRED_AUDIO_SETTINGS_CHANNELS = ['music', 'sfx'] as const;

/**
 * User audio preferences. `music` and `sfx` are required because they predate
 * the other channels and every existing call site supplies them; `master`,
 * `ambient`, and `ui` are optional so a game only carries the channels it
 * actually offers.
 */
export type AudioSettingsValue = {
  musicEnabled: boolean;
  musicVolume: number;
  sfxEnabled: boolean;
  sfxVolume: number;
  masterEnabled?: boolean;
  masterVolume?: number;
  ambientEnabled?: boolean;
  ambientVolume?: number;
  uiEnabled?: boolean;
  uiVolume?: number;
};

type PartialAudioSettingsValue = Partial<AudioSettingsValue>;

type ChannelPair = { enabled: boolean | undefined; volume: number | undefined };

/**
 * Read one channel's `{ enabled, volume }` out of a settings value. Returns
 * `undefined` for a channel the value does not define at all — which is how an
 * old four-field value stays distinguishable from one that opted out.
 */
export function readAudioChannel(
  value: PartialAudioSettingsValue,
  channel: AudioSettingsChannel
): ChannelPair | undefined {
  const enabled = value[`${channel}Enabled`];
  const volume = value[`${channel}Volume`];
  if (enabled === undefined && volume === undefined) return undefined;
  return {
    enabled: typeof enabled === 'boolean' ? enabled : undefined,
    volume: typeof volume === 'number' ? volume : undefined,
  };
}

/** Channels a value actually defines, in canonical order. */
export function definedAudioChannels(
  value: PartialAudioSettingsValue
): AudioSettingsChannel[] {
  return AUDIO_SETTINGS_CHANNELS.filter(
    (channel) => readAudioChannel(value, channel) !== undefined
  );
}

/**
 * Translate a settings value into the `AudioCueSettings` an `AudioCueProvider`
 * gates on, so the same user preferences drive both the sliders and the cues.
 * Channels the value does not define are omitted, which leaves them enabled at
 * full volume — the cue channel's own default.
 */
export function toAudioCueSettings(
  value: PartialAudioSettingsValue
): AudioCueSettings {
  const settings: AudioCueSettings = {};
  for (const channel of definedAudioChannels(value)) {
    const pair = readAudioChannel(value, channel);
    if (pair === undefined) continue;
    settings[channel] = {
      ...(pair.enabled === undefined ? {} : { enabled: pair.enabled }),
      ...(pair.volume === undefined ? {} : { volume: pair.volume }),
    };
  }
  return settings;
}

/**
 * Effective 0-1 gain for `channel`: `master.enabled && channel.enabled` scaling
 * `master.volume/100 * channel.volume/100`, and 0 when either is off. An
 * undefined channel counts as enabled at full volume, so a game that never
 * shows an ambient slider still gets ambient audio at the master level.
 */
export function resolveAudioChannelGain(
  value: PartialAudioSettingsValue | undefined,
  channel: AudioSettingsChannel
) {
  if (value === undefined) return 1;

  const master = readAudioChannel(value, 'master');
  if (master?.enabled === false) return 0;
  const masterGain = clampAudioCueVolume(master?.volume) / 100;
  if (channel === 'master') return masterGain;

  const own = readAudioChannel(value, channel);
  if (own?.enabled === false) return 0;
  return masterGain * (clampAudioCueVolume(own?.volume) / 100);
}
