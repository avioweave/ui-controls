// @vitest-environment node
import { describe, expect, test } from 'vitest';
import {
  AUDIO_SETTINGS_CHANNELS,
  DEFAULT_AUDIO_CHANNEL_VOLUMES,
  definedAudioChannels,
  readAudioChannel,
  resolveAudioChannelGain,
  toAudioCueSettings,
  type AudioSettingsValue,
} from './audio-settings-channels.ts';

const legacy: AudioSettingsValue = {
  musicEnabled: true,
  musicVolume: 70,
  sfxEnabled: true,
  sfxVolume: 80,
};

const full: AudioSettingsValue = {
  ...legacy,
  masterEnabled: true,
  masterVolume: 50,
  ambientEnabled: true,
  ambientVolume: 60,
  uiEnabled: true,
  uiVolume: 80,
};

describe('channel metadata', () => {
  test('master leads the canonical order', () => {
    expect(AUDIO_SETTINGS_CHANNELS[0]).toBe('master');
    expect([...AUDIO_SETTINGS_CHANNELS]).toEqual([
      'master',
      'music',
      'ambient',
      'sfx',
      'ui',
    ]);
  });

  test('every channel has a default volume in range', () => {
    for (const channel of AUDIO_SETTINGS_CHANNELS) {
      const volume = DEFAULT_AUDIO_CHANNEL_VOLUMES[channel];
      expect(volume).toBeGreaterThanOrEqual(0);
      expect(volume).toBeLessThanOrEqual(100);
    }
  });
});

describe('readAudioChannel', () => {
  test('returns undefined for a channel the value does not define', () => {
    expect(readAudioChannel(legacy, 'ambient')).toBeUndefined();
    expect(readAudioChannel(legacy, 'master')).toBeUndefined();
  });

  test('reads a defined channel', () => {
    expect(readAudioChannel(full, 'ui')).toEqual({
      enabled: true,
      volume: 80,
    });
  });

  test('a half-defined channel still counts as defined', () => {
    expect(readAudioChannel({ ...legacy, uiVolume: 10 }, 'ui')).toEqual({
      enabled: undefined,
      volume: 10,
    });
  });
});

describe('definedAudioChannels', () => {
  test('a legacy value defines only music and sfx', () => {
    expect(definedAudioChannels(legacy)).toEqual(['music', 'sfx']);
  });

  test('a full value defines all five, in canonical order', () => {
    expect(definedAudioChannels(full)).toEqual([
      'master',
      'music',
      'ambient',
      'sfx',
      'ui',
    ]);
  });

  test('an empty value defines nothing', () => {
    expect(definedAudioChannels({})).toEqual([]);
  });
});

describe('resolveAudioChannelGain', () => {
  test('undefined settings leave everything at full volume', () => {
    expect(resolveAudioChannelGain(undefined, 'ui')).toBe(1);
  });

  test('master scales the other channels', () => {
    expect(resolveAudioChannelGain(full, 'sfx')).toBeCloseTo(0.4);
    expect(resolveAudioChannelGain(full, 'music')).toBeCloseTo(0.35);
  });

  test('asking for master returns just its own gain', () => {
    expect(resolveAudioChannelGain(full, 'master')).toBeCloseTo(0.5);
  });

  test('master disabled silences every channel including itself', () => {
    const off = { ...full, masterEnabled: false };
    for (const channel of AUDIO_SETTINGS_CHANNELS) {
      expect(resolveAudioChannelGain(off, channel)).toBe(0);
    }
  });

  test('master at volume 0 silences every other channel', () => {
    const zero = { ...full, masterVolume: 0 };
    expect(resolveAudioChannelGain(zero, 'master')).toBe(0);
    expect(resolveAudioChannelGain(zero, 'sfx')).toBe(0);
  });

  test('a channel at volume 0 is silent without touching the others', () => {
    const quiet = { ...full, sfxVolume: 0 };
    expect(resolveAudioChannelGain(quiet, 'sfx')).toBe(0);
    expect(resolveAudioChannelGain(quiet, 'music')).toBeCloseTo(0.35);
  });

  test('a disabled channel is silent while master stays audible', () => {
    const quiet = { ...full, uiEnabled: false };
    expect(resolveAudioChannelGain(quiet, 'ui')).toBe(0);
    expect(resolveAudioChannelGain(quiet, 'master')).toBeCloseTo(0.5);
  });

  test('an undefined channel plays at the master level', () => {
    expect(resolveAudioChannelGain(legacy, 'ambient')).toBe(1);
    expect(
      resolveAudioChannelGain({ ...legacy, masterVolume: 40 }, 'ambient')
    ).toBeCloseTo(0.4);
  });

  test('non-finite volumes are silence, not a default', () => {
    expect(
      resolveAudioChannelGain({ ...full, sfxVolume: Number.NaN }, 'sfx')
    ).toBe(0);
    expect(
      resolveAudioChannelGain(
        { ...full, masterVolume: Number.POSITIVE_INFINITY },
        'sfx'
      )
    ).toBe(0);
  });

  test('out-of-range volumes clamp instead of amplifying', () => {
    expect(
      resolveAudioChannelGain(
        { ...full, masterVolume: 400, sfxVolume: 400 },
        'sfx'
      )
    ).toBe(1);
    expect(resolveAudioChannelGain({ ...full, sfxVolume: -50 }, 'sfx')).toBe(0);
  });
});

describe('toAudioCueSettings', () => {
  test('omits channels the value does not define', () => {
    expect(toAudioCueSettings(legacy)).toEqual({
      music: { enabled: true, volume: 70 },
      sfx: { enabled: true, volume: 80 },
    });
  });

  test('carries every defined channel', () => {
    expect(toAudioCueSettings(full).master).toEqual({
      enabled: true,
      volume: 50,
    });
  });

  test('agrees with resolveAudioChannelGain for every channel', async () => {
    const { resolveAudioCueGain } = await import('./audio-cue.ts');
    const settings = toAudioCueSettings(full);
    for (const channel of AUDIO_SETTINGS_CHANNELS) {
      expect(resolveAudioCueGain(settings, channel)).toBeCloseTo(
        resolveAudioChannelGain(full, channel)
      );
    }
  });
});

describe('partial channel definitions', () => {
  test('a volume-only channel carries just the volume into cue settings', () => {
    expect(toAudioCueSettings({ ...legacy, uiVolume: 10 }).ui).toEqual({
      volume: 10,
    });
  });

  test('an enabled-only channel carries just the flag', () => {
    expect(toAudioCueSettings({ ...legacy, uiEnabled: false }).ui).toEqual({
      enabled: false,
    });
  });

  test('an enabled-only channel plays at the master level', () => {
    expect(
      resolveAudioChannelGain({ ...legacy, ambientEnabled: true }, 'ambient')
    ).toBe(1);
  });

  test('a volume-only master still gates the rest', () => {
    expect(
      resolveAudioChannelGain({ ...legacy, masterVolume: 20 }, 'music')
    ).toBeCloseTo(0.14);
  });

  test('an empty value produces empty cue settings', () => {
    expect(toAudioCueSettings({})).toEqual({});
  });
});
