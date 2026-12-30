import { createContext, useCallback, useContext, useRef } from 'react';
import type { ReactNode } from 'react';
import {
  DEFAULT_AUDIO_CUE_CHANNEL,
  resolveAudioCueGain,
  type AudioCueChannel,
  type AudioCueInput,
  type AudioCueSettings,
  type AudioCue,
} from './audio-cue.ts';

export type PublishAudioCue = (cue: AudioCueInput) => void;

/** Module-level so the no-provider path allocates nothing. */
function noopPublish(): void {
  // No provider mounted: controls can emit unconditionally and nothing plays.
}

const AudioCueContext = createContext<PublishAudioCue>(noopPublish);

/**
 * The settings themselves, so a sound source can ask what it is allowed to be
 * before it makes a sound. Separate from the publish context because this one
 * has to re-render its readers when a channel moves.
 */
const AudioCueSettingsContext = createContext<AudioCueSettings | undefined>(
  undefined
);

export function AudioCueProvider(props: {
  /** Receives every cue that survives gating. */
  onCue: (cue: AudioCue) => void;
  /** Omit to leave every channel enabled at full volume. */
  settings?: AudioCueSettings;
  children?: ReactNode;
}) {
  const onCueRef = useRef(props.onCue);
  onCueRef.current = props.onCue;
  const settingsRef = useRef(props.settings);
  settingsRef.current = props.settings;

  const publish = useCallback<PublishAudioCue>((cue) => {
    const channel = cue.channel ?? DEFAULT_AUDIO_CUE_CHANNEL;
    const gain = resolveAudioCueGain(settingsRef.current, channel);
    if (gain <= 0) return;
    onCueRef.current({
      name: cue.name,
      channel,
      gain,
      at: performance.now(),
      ...(cue.source === undefined ? {} : { source: cue.source }),
    });
  }, []);

  return (
    <AudioCueSettingsContext.Provider value={props.settings}>
      <AudioCueContext.Provider value={publish}>
        {props.children}
      </AudioCueContext.Provider>
    </AudioCueSettingsContext.Provider>
  );
}

/**
 * Stable publish function. Safe to call with no provider mounted, where it is a
 * no-op, so controls can emit unconditionally.
 */
export function useAudioCue(): PublishAudioCue {
  return useContext(AudioCueContext);
}

/**
 * The 0-1 gain `channel` is allowed right now. 1 with no provider mounted, so
 * a sound source can scale by it unconditionally.
 */
export function useAudioCueGain(
  channel: AudioCueChannel = DEFAULT_AUDIO_CUE_CHANNEL
) {
  return resolveAudioCueGain(useContext(AudioCueSettingsContext), channel);
}
