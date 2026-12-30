import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, useRef, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { AudioCue, AudioCueSettings } from './audio-cue.ts';
import {
  AudioCueProvider,
  useAudioCue,
  useAudioCueGain,
} from './audio-cue-provider.tsx';

function Emitter(props: { name?: string; channel?: AudioCue['channel'] }) {
  const publish = useAudioCue();
  const identities = useRef(new Set<unknown>());
  identities.current.add(publish);

  return (
    <button
      type="button"
      data-identities={identities.current.size}
      onClick={() =>
        publish({
          name: props.name ?? 'ui.press',
          ...(props.channel === undefined ? {} : { channel: props.channel }),
        })
      }
    >
      emit
    </button>
  );
}

function setup(
  ui: ReactNode,
  settings?: AudioCueSettings
): { onCue: ReturnType<typeof vi.fn>; rerender: (next: ReactNode) => void } {
  const onCue = vi.fn();
  const wrap = (node: ReactNode) => (
    <AudioCueProvider
      onCue={onCue}
      {...(settings === undefined ? {} : { settings })}
    >
      {node}
    </AudioCueProvider>
  );
  const { rerender } = render(wrap(ui));
  return { onCue, rerender: (next) => rerender(wrap(next)) };
}

describe('useAudioCue without a provider', () => {
  it('does not throw and delivers nothing', async () => {
    render(<Emitter />);
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('hands out the same function on every render', () => {
    const { rerender } = render(<Emitter />);
    rerender(<Emitter name="ui.toggle-on" />);
    rerender(<Emitter name="ui.toggle-off" />);
    expect(screen.getByRole('button').dataset.identities).toBe('1');
  });
});

describe('AudioCueProvider', () => {
  it('delivers a cue with channel, gain and timestamp', async () => {
    const { onCue } = setup(<Emitter />, { master: { volume: 50 } });
    await userEvent.click(screen.getByRole('button'));
    expect(onCue).toHaveBeenCalledTimes(1);
    const cue = onCue.mock.calls[0]?.[0] as AudioCue;
    expect(cue.name).toBe('ui.press');
    expect(cue.channel).toBe('ui');
    expect(cue.gain).toBe(0.5);
    expect(Number.isFinite(cue.at)).toBe(true);
    expect(cue).not.toHaveProperty('source');
  });

  it('carries an explicit channel and source through', () => {
    const onCue = vi.fn();
    function WithSource() {
      const publish = useAudioCue();
      useEffect(() => {
        publish({ name: 'sfx.hit', channel: 'sfx', source: 'grid-quest' });
      }, [publish]);
      return null;
    }
    render(
      <AudioCueProvider onCue={onCue}>
        <WithSource />
      </AudioCueProvider>
    );
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'sfx.hit',
        channel: 'sfx',
        source: 'grid-quest',
        gain: 1,
      })
    );
  });

  it('drops a cue on a disabled channel', async () => {
    const { onCue } = setup(<Emitter channel="sfx" />, {
      sfx: { enabled: false },
    });
    await userEvent.click(screen.getByRole('button'));
    expect(onCue).not.toHaveBeenCalled();
  });

  it('drops a cue when master is off', async () => {
    const { onCue } = setup(<Emitter />, { master: { enabled: false } });
    await userEvent.click(screen.getByRole('button'));
    expect(onCue).not.toHaveBeenCalled();
  });

  it('drops a cue at zero volume', async () => {
    const { onCue } = setup(<Emitter />, { ui: { volume: 0 } });
    await userEvent.click(screen.getByRole('button'));
    expect(onCue).not.toHaveBeenCalled();
  });

  it('keeps the publish identity stable across rerenders', () => {
    const { rerender } = setup(<Emitter />);
    rerender(<Emitter name="a" />);
    rerender(<Emitter name="b" />);
    expect(screen.getByRole('button').dataset.identities).toBe('1');
  });

  it('reads the latest settings and handler without a new identity', async () => {
    const first = vi.fn();
    const second = vi.fn();
    const wrap = (onCue: typeof first, settings: AudioCueSettings) => (
      <AudioCueProvider onCue={onCue} settings={settings}>
        <Emitter />
      </AudioCueProvider>
    );
    const { rerender } = render(wrap(first, { ui: { enabled: false } }));
    await userEvent.click(screen.getByRole('button'));
    expect(first).not.toHaveBeenCalled();

    rerender(wrap(second, { ui: { enabled: true, volume: 100 } }));
    await userEvent.click(screen.getByRole('button'));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button').dataset.identities).toBe('1');
  });
});

function ignoreCue() {
  // The gain hook is the subject; cue delivery is tested above.
}

describe('useAudioCueGain', () => {
  function Gain(props: { channel?: 'master' | 'sfx' | 'ui' }) {
    const gain = useAudioCueGain(props.channel);

    return <output>{gain}</output>;
  }

  it('is full volume with no provider mounted', () => {
    render(<Gain />);

    expect(screen.getByRole('status').textContent).toBe('1');
  });

  it('folds master into the channel', () => {
    render(
      <AudioCueProvider
        onCue={ignoreCue}
        settings={{ master: { volume: 50 }, sfx: { volume: 40 } }}
      >
        <Gain channel="sfx" />
      </AudioCueProvider>
    );

    expect(screen.getByRole('status').textContent).toBe(String(0.5 * 0.4));
  });

  it('is zero when master is disabled', () => {
    render(
      <AudioCueProvider
        onCue={ignoreCue}
        settings={{ master: { enabled: false } }}
      >
        <Gain channel="ui" />
      </AudioCueProvider>
    );

    expect(screen.getByRole('status').textContent).toBe('0');
  });

  it('defaults to the ui channel', () => {
    render(
      <AudioCueProvider onCue={ignoreCue} settings={{ ui: { volume: 25 } }}>
        <Gain />
      </AudioCueProvider>
    );

    expect(screen.getByRole('status').textContent).toBe('0.25');
  });

  it('re-renders its reader when a channel moves', () => {
    const { rerender } = render(
      <AudioCueProvider onCue={ignoreCue} settings={{ ui: { volume: 100 } }}>
        <Gain />
      </AudioCueProvider>
    );

    expect(screen.getByRole('status').textContent).toBe('1');

    rerender(
      <AudioCueProvider onCue={ignoreCue} settings={{ ui: { volume: 20 } }}>
        <Gain />
      </AudioCueProvider>
    );

    expect(screen.getByRole('status').textContent).toBe('0.2');
  });
});
