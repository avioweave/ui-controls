import { useLocalStorageState } from '../storage/use-local-storage.ts';
import { useNormalizedLocalStorageNumber } from '../storage/use-normalized-local-storage-number.ts';

import { DEFAULT_AUDIO_CHANNEL_VOLUMES } from './audio-settings-channels.ts';

const DEFAULT_MUSIC_VOLUME = DEFAULT_AUDIO_CHANNEL_VOLUMES.music;
const DEFAULT_SFX_VOLUME = DEFAULT_AUDIO_CHANNEL_VOLUMES.sfx;
const DEFAULT_MASTER_VOLUME = DEFAULT_AUDIO_CHANNEL_VOLUMES.master;
const DEFAULT_AMBIENT_VOLUME = DEFAULT_AUDIO_CHANNEL_VOLUMES.ambient;
const DEFAULT_UI_VOLUME = DEFAULT_AUDIO_CHANNEL_VOLUMES.ui;

export type SharedGameAudioSettings = {
  musicEnabled: boolean;
  setMusicEnabled: (value: boolean) => void;
  musicVolume: number;
  setMusicVolume: (value: number) => void;
  sfxEnabled: boolean;
  setSfxEnabled: (value: boolean) => void;
  sfxVolume: number;
  setSfxVolume: (value: number) => void;
  masterEnabled: boolean;
  setMasterEnabled: (value: boolean) => void;
  masterVolume: number;
  setMasterVolume: (value: number) => void;
  ambientEnabled: boolean;
  setAmbientEnabled: (value: boolean) => void;
  ambientVolume: number;
  setAmbientVolume: (value: number) => void;
  uiEnabled: boolean;
  setUiEnabled: (value: boolean) => void;
  uiVolume: number;
  setUiVolume: (value: number) => void;
};

export function clampGameAudioVolume(value: number) {
  if (!Number.isFinite(value)) {
    return DEFAULT_MUSIC_VOLUME;
  }

  return Math.max(0, Math.min(100, Math.round(value)));
}

export function useSharedGameAudioSettings(): SharedGameAudioSettings {
  const [musicEnabled, setMusicEnabled] = useLocalStorageState(
    'games:audio-music-enabled',
    true
  );
  const [musicVolume, setMusicVolume] = useNormalizedLocalStorageNumber(
    'games:audio-music-volume',
    DEFAULT_MUSIC_VOLUME,
    clampGameAudioVolume
  );
  const [sfxEnabled, setSfxEnabled] = useLocalStorageState(
    'games:audio-sfx-enabled',
    true
  );
  const [sfxVolume, setSfxVolume] = useNormalizedLocalStorageNumber(
    'games:audio-sfx-volume',
    DEFAULT_SFX_VOLUME,
    clampGameAudioVolume
  );

  const [masterEnabled, setMasterEnabled] = useLocalStorageState(
    'games:audio-master-enabled',
    true
  );
  const [masterVolume, setMasterVolume] = useNormalizedLocalStorageNumber(
    'games:audio-master-volume',
    DEFAULT_MASTER_VOLUME,
    clampGameAudioVolume
  );
  const [ambientEnabled, setAmbientEnabled] = useLocalStorageState(
    'games:audio-ambient-enabled',
    true
  );
  const [ambientVolume, setAmbientVolume] = useNormalizedLocalStorageNumber(
    'games:audio-ambient-volume',
    DEFAULT_AMBIENT_VOLUME,
    clampGameAudioVolume
  );
  const [uiEnabled, setUiEnabled] = useLocalStorageState(
    'games:audio-ui-enabled',
    true
  );
  const [uiVolume, setUiVolume] = useNormalizedLocalStorageNumber(
    'games:audio-ui-volume',
    DEFAULT_UI_VOLUME,
    clampGameAudioVolume
  );

  return {
    musicEnabled,
    setMusicEnabled,
    musicVolume,
    setMusicVolume,
    sfxEnabled,
    setSfxEnabled,
    sfxVolume,
    setSfxVolume,
    masterEnabled,
    setMasterEnabled,
    masterVolume,
    setMasterVolume,
    ambientEnabled,
    setAmbientEnabled,
    ambientVolume,
    setAmbientVolume,
    uiEnabled,
    setUiEnabled,
    uiVolume,
    setUiVolume,
  };
}
