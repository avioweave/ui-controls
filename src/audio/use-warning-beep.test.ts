import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { AudioCueProvider } from './audio-cue-provider.tsx';
import type { AudioCueSettings } from './audio-cue.ts';
import { useWarningBeep } from './use-warning-beep.ts';

function mockAudioContext(state: AudioContextState = 'running') {
  const resume = vi.fn();
  const stop = vi.fn();
  const start = vi.fn();
  const connect = vi.fn();
  const setValueAtTime = vi.fn();
  const exponentialRampToValueAtTime = vi.fn();

  class MockAudioContext {
    state = state;
    resume = resume;
    currentTime = 0;
    destination = {};
    createGain = vi.fn(() => ({
      gain: { setValueAtTime, exponentialRampToValueAtTime },
      connect,
    }));
    createOscillator = vi.fn(() => ({
      type: 'sine' as const,
      frequency: { setValueAtTime },
      connect,
      start,
      stop,
    }));
  }

  vi.stubGlobal('AudioContext', MockAudioContext);

  return { start, stop, connect, resume, setValueAtTime };
}

function withSettings(settings: AudioCueSettings) {
  // createElement rather than JSX: check:test-pairs wants this file to carry
  // the same extension as the source it covers.
  return function Wrapper(props: { children: ReactNode }) {
    return createElement(
      AudioCueProvider,
      { onCue: ignoreCue, settings },
      props.children
    );
  };
}

function ignoreCue() {
  // The beep does not publish cues; the provider is here for its settings.
}

describe('useWarningBeep', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('plays a beep via Web Audio API', () => {
    const { start, stop } = mockAudioContext();
    const { result } = renderHook(() => useWarningBeep());

    result.current.play();

    expect(start).toHaveBeenCalledOnce();
    expect(stop).toHaveBeenCalledOnce();
  });

  it('does not play when disabled', () => {
    const { start } = mockAudioContext();
    const { result } = renderHook(() => useWarningBeep({ enabled: false }));

    result.current.play();

    expect(start).not.toHaveBeenCalled();
  });

  it('does not play when volume is zero', () => {
    const { start } = mockAudioContext();
    const { result } = renderHook(() => useWarningBeep({ volume: 0 }));

    result.current.play();

    expect(start).not.toHaveBeenCalled();
  });

  it('does not throw when AudioContext is unavailable', () => {
    vi.stubGlobal('AudioContext', undefined);
    const { result } = renderHook(() => useWarningBeep());

    expect(() => result.current.play()).not.toThrow();
  });

  it('does not play when the master channel is muted', () => {
    const { start } = mockAudioContext();
    const { result } = renderHook(() => useWarningBeep(), {
      wrapper: withSettings({ master: { enabled: false } }),
    });

    result.current.play();

    expect(start).not.toHaveBeenCalled();
  });

  it('does not play when its own channel is silent', () => {
    const { start } = mockAudioContext();
    const { result } = renderHook(() => useWarningBeep({ channel: 'sfx' }), {
      wrapper: withSettings({ sfx: { volume: 0 } }),
    });

    result.current.play();

    expect(start).not.toHaveBeenCalled();
  });

  it('scales its gain by master and the channel together', () => {
    const { setValueAtTime } = mockAudioContext();
    const { result } = renderHook(
      () => useWarningBeep({ volume: 50, channel: 'sfx' }),
      { wrapper: withSettings({ master: { volume: 50 }, sfx: { volume: 40 } }) }
    );

    result.current.play();

    // 50/100 * (0.5 * 0.4) * 0.3
    expect(setValueAtTime).toHaveBeenCalledWith(0.03, 0);
  });

  it('plays at full channel gain with no provider mounted', () => {
    const { setValueAtTime } = mockAudioContext();
    const { result } = renderHook(() => useWarningBeep({ volume: 100 }));

    result.current.play();

    expect(setValueAtTime).toHaveBeenCalledWith(0.3, 0);
  });

  it('resumes a context that autoplay policy left suspended', () => {
    const { resume, start } = mockAudioContext('suspended');
    const { result } = renderHook(() => useWarningBeep());

    result.current.play();

    expect(resume).toHaveBeenCalledOnce();
    expect(start).toHaveBeenCalledOnce();
  });

  it('does not resume a context that is already running', () => {
    const { resume } = mockAudioContext('running');
    const { result } = renderHook(() => useWarningBeep());

    result.current.play();

    expect(resume).not.toHaveBeenCalled();
  });
});
