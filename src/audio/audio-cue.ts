/** Channels a cue can be published on. `master` scales every other channel. */
export const AUDIO_CUE_CHANNELS = [
  'master',
  'music',
  'ambient',
  'sfx',
  'ui',
] as const;

export type AudioCueChannel = (typeof AUDIO_CUE_CHANNELS)[number];

/** Enabled flag and 0-100 volume for one channel. */
export type AudioCueChannelState = {
  enabled?: boolean;
  volume?: number;
};

/** Per-channel settings. Omitted channels default to enabled at full volume. */
export type AudioCueSettings = Partial<
  Record<AudioCueChannel, AudioCueChannelState>
>;

/** What a control publishes. `channel` defaults to `ui`. */
export type AudioCueInput = {
  name: string;
  channel?: AudioCueChannel;
  source?: string;
};

/** What a subscriber receives, with the resolved gain already applied. */
export type AudioCue = {
  name: string;
  channel: AudioCueChannel;
  /** 0-1 product of master and channel volume. Never 0 for a delivered cue. */
  gain: number;
  /** `performance.now()` at publish time. */
  at: number;
  source?: string;
};

export const DEFAULT_AUDIO_CUE_CHANNEL: AudioCueChannel = 'ui';

/** Clamp to 0-100. Non-finite volumes are silence, not a default. */
export function clampAudioCueVolume(value: number | undefined) {
  if (value === undefined) return 100;
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

/**
 * Effective 0-1 gain for `channel`. `master` gates and scales every other
 * channel; asking for `master` itself returns just its own gain.
 */
export function resolveAudioCueGain(
  settings: AudioCueSettings | undefined,
  channel: AudioCueChannel
) {
  const master = settings?.master;
  if (master?.enabled === false) return 0;
  const masterGain = clampAudioCueVolume(master?.volume) / 100;
  if (channel === 'master') return masterGain;

  const own = settings?.[channel];
  if (own?.enabled === false) return 0;
  return masterGain * (clampAudioCueVolume(own?.volume) / 100);
}
