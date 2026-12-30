import { useCallback, useRef } from 'react';

import {
  DEFAULT_AUDIO_CUE_CHANNEL,
  type AudioCueChannel,
} from './audio-cue.ts';
import { useAudioCueGain } from './audio-cue-provider.tsx';

export type UseWarningBeepOptions = {
  enabled?: boolean;
  volume?: number;
  frequency?: number;
  duration?: number;
  /** Mixer channel the beep is scaled by. Defaults to `ui`. */
  channel?: AudioCueChannel;
};

export function useWarningBeep(options?: UseWarningBeepOptions) {
  const enabled = options?.enabled ?? true;
  const volume = options?.volume ?? 80;
  const frequency = options?.frequency ?? 880;
  const duration = options?.duration ?? 0.08;
  const channel = options?.channel ?? DEFAULT_AUDIO_CUE_CHANNEL;
  const channelGain = useAudioCueGain(channel);
  const ctxRef = useRef<AudioContext | null>(null);

  const play = useCallback(() => {
    if (!enabled || volume <= 0 || channelGain <= 0) return;
    try {
      ctxRef.current ??= new AudioContext();
      const ctx = ctxRef.current;
      // Created outside a user gesture a context starts suspended, and its
      // clock does not run: scheduling against it produces silence, not an
      // error. The cached context stays suspended for every later beep too.
      if (ctx.state === 'suspended') void ctx.resume();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(
        (volume / 100) * channelGain * 0.3,
        ctx.currentTime
      );
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      gain.connect(ctx.destination);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      osc.connect(gain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Web Audio not available
    }
  }, [enabled, volume, frequency, duration, channelGain]);

  return { play };
}
