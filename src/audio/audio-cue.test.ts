// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  AUDIO_CUE_CHANNELS,
  clampAudioCueVolume,
  DEFAULT_AUDIO_CUE_CHANNEL,
  resolveAudioCueGain,
} from './audio-cue.ts';

describe('clampAudioCueVolume', () => {
  it('defaults to full volume when unset', () => {
    expect(clampAudioCueVolume(undefined)).toBe(100);
  });

  it('treats non-finite volumes as silence', () => {
    expect(clampAudioCueVolume(Number.NaN)).toBe(0);
    expect(clampAudioCueVolume(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampAudioCueVolume(Number.NEGATIVE_INFINITY)).toBe(0);
  });

  it('clamps to 0-100', () => {
    expect(clampAudioCueVolume(-40)).toBe(0);
    expect(clampAudioCueVolume(1e9)).toBe(100);
    expect(clampAudioCueVolume(42)).toBe(42);
  });
});

describe('resolveAudioCueGain', () => {
  it('is full gain with no settings at all', () => {
    for (const channel of AUDIO_CUE_CHANNELS) {
      expect(resolveAudioCueGain(undefined, channel)).toBe(1);
      expect(resolveAudioCueGain({}, channel)).toBe(1);
    }
  });

  it('multiplies master by the channel volume', () => {
    const gain = resolveAudioCueGain(
      { master: { volume: 50 }, ui: { volume: 50 } },
      'ui'
    );
    expect(gain).toBe(0.25);
  });

  it('returns silence when master is disabled', () => {
    for (const channel of AUDIO_CUE_CHANNELS) {
      const settings = {
        [channel]: { volume: 100 },
        master: { enabled: false, volume: 100 },
      };
      expect(resolveAudioCueGain(settings, channel)).toBe(0);
    }
  });

  it('returns silence when the channel itself is disabled', () => {
    expect(resolveAudioCueGain({ sfx: { enabled: false } }, 'sfx')).toBe(0);
    expect(resolveAudioCueGain({ sfx: { enabled: false } }, 'ui')).toBe(1);
  });

  it('returns silence at zero volume on either level', () => {
    expect(resolveAudioCueGain({ master: { volume: 0 } }, 'ui')).toBe(0);
    expect(resolveAudioCueGain({ ui: { volume: 0 } }, 'ui')).toBe(0);
  });

  it('reports master on its own without squaring it', () => {
    expect(resolveAudioCueGain({ master: { volume: 25 } }, 'master')).toBe(
      0.25
    );
  });

  it('defaults to the ui channel', () => {
    expect(DEFAULT_AUDIO_CUE_CHANNEL).toBe('ui');
    expect(AUDIO_CUE_CHANNELS).toContain(DEFAULT_AUDIO_CUE_CHANNEL);
  });
});
