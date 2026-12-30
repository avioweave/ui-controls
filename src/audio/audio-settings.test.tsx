import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  AudioSettingsFields,
  formatAudioSettingsSummary,
} from './audio-settings.tsx';

describe('audio settings controls', () => {
  it('formats a compact shared audio summary', () => {
    expect(
      formatAudioSettingsSummary({
        musicEnabled: true,
        musicVolume: 70,
        sfxEnabled: false,
        sfxVolume: 80,
      })
    ).toBe('Music 70%, SFX off');
  });

  it('updates toggle and volume controls through user input', async () => {
    const user = userEvent.setup();
    const onMusicEnabledChange = vi.fn();
    const onMusicVolumeChange = vi.fn();
    const onSfxEnabledChange = vi.fn();
    const onSfxVolumeChange = vi.fn();

    function Harness() {
      const [value, setValue] = useState({
        musicEnabled: true,
        musicVolume: 65,
        sfxEnabled: true,
        sfxVolume: 80,
      });

      return (
        <AudioSettingsFields
          value={value}
          onMusicEnabledChange={(nextValue) => {
            onMusicEnabledChange(nextValue);
            setValue((current) => ({ ...current, musicEnabled: nextValue }));
          }}
          onMusicVolumeChange={(nextValue) => {
            onMusicVolumeChange(nextValue);
            setValue((current) => ({ ...current, musicVolume: nextValue }));
          }}
          onSfxEnabledChange={(nextValue) => {
            onSfxEnabledChange(nextValue);
            setValue((current) => ({ ...current, sfxEnabled: nextValue }));
          }}
          onSfxVolumeChange={(nextValue) => {
            onSfxVolumeChange(nextValue);
            setValue((current) => ({ ...current, sfxVolume: nextValue }));
          }}
        />
      );
    }

    render(<Harness />);

    expect(screen.getByText('Audio preferences')).toBeInTheDocument();
    expect(
      screen.getByText('Current preference: Music 65%, SFX 80%.')
    ).toBeInTheDocument();

    const musicToggle = screen.getAllByRole('checkbox')[0]!;
    const musicVolume = screen.getAllByRole('slider')[0]!;

    await user.click(musicToggle);
    expect(onMusicEnabledChange).toHaveBeenCalledWith(false);
    expect(musicVolume).toBeDisabled();
    expect(
      screen.getByText('Current preference: Music off, SFX 80%.')
    ).toBeInTheDocument();

    await user.click(musicToggle);
    fireEvent.change(musicVolume, { target: { value: '42' } });

    expect(onMusicEnabledChange).toHaveBeenLastCalledWith(true);
    expect(onMusicVolumeChange).toHaveBeenLastCalledWith(42);
    expect(
      screen.getByText('Current preference: Music 42%, SFX 80%.')
    ).toBeInTheDocument();
    expect(onSfxEnabledChange).not.toHaveBeenCalled();
    expect(onSfxVolumeChange).not.toHaveBeenCalled();
  });

  it('renders without optional copy and shares one volume label', () => {
    render(
      <AudioSettingsFields
        value={{
          musicEnabled: true,
          musicVolume: 65,
          sfxEnabled: true,
          sfxVolume: 80,
        }}
        onMusicEnabledChange={vi.fn()}
        onMusicVolumeChange={vi.fn()}
        onSfxEnabledChange={vi.fn()}
        onSfxVolumeChange={vi.fn()}
        volumeLabel="Level"
      />
    );

    expect(screen.getAllByText(/^Level/u)).toHaveLength(2);
    expect(document.querySelector('.kglab-audio-settings-copy')).toBeNull();
  });

  it('falls back to a text label when the title is not a string', () => {
    render(
      <AudioSettingsFields
        title={<span>Sound</span>}
        value={{
          musicEnabled: true,
          musicVolume: 65,
          sfxEnabled: true,
          sfxVolume: 80,
        }}
        onMusicEnabledChange={vi.fn()}
        onMusicVolumeChange={vi.fn()}
        onSfxEnabledChange={vi.fn()}
        onSfxVolumeChange={vi.fn()}
      />
    );

    expect(
      screen.getByRole('region', { name: 'Audio preferences' })
    ).toBeInTheDocument();
  });
});

describe('multi-channel rendering', () => {
  const legacyValue = {
    musicEnabled: true,
    musicVolume: 70,
    sfxEnabled: true,
    sfxVolume: 80,
  };
  const fullValue = {
    ...legacyValue,
    masterEnabled: true,
    masterVolume: 100,
    ambientEnabled: true,
    ambientVolume: 60,
    uiEnabled: true,
    uiVolume: 80,
  };
  const noop = vi.fn();
  const legacyHandlers = {
    onMusicEnabledChange: noop,
    onMusicVolumeChange: noop,
    onSfxEnabledChange: noop,
    onSfxVolumeChange: noop,
  };

  it('a legacy value renders exactly the two rows it always did', () => {
    const { container } = render(
      <AudioSettingsFields value={legacyValue} {...legacyHandlers} />
    );
    expect(
      [...container.querySelectorAll('[data-audio-channel]')].map((row) =>
        row.getAttribute('data-audio-channel')
      )
    ).toEqual(['music', 'sfx']);
    expect(container.querySelector('.kglab-audio-settings-master')).toBeNull();
    expect(
      container.querySelector('.kglab-audio-settings-summary')?.textContent
    ).toBe('Current preference: Music 70%, SFX 80%.');
  });

  it('a full value renders all five with master set apart', () => {
    const { container } = render(
      <AudioSettingsFields value={fullValue} {...legacyHandlers} />
    );
    expect(
      [...container.querySelectorAll('[data-audio-channel]')].map((row) =>
        row.getAttribute('data-audio-channel')
      )
    ).toEqual(['master', 'music', 'ambient', 'sfx', 'ui']);
    const master = container.querySelector('.kglab-audio-settings-master');
    expect(
      master?.querySelector('[data-audio-channel="master"]')
    ).not.toBeNull();
    expect(
      container.querySelector(
        '.kglab-audio-settings-grid [data-audio-channel="master"]'
      )
    ).toBeNull();
  });

  it('channels prop selects and orders what is rendered', () => {
    const { container } = render(
      <AudioSettingsFields
        value={fullValue}
        channels={['ui', 'music']}
        {...legacyHandlers}
      />
    );
    expect(
      [...container.querySelectorAll('[data-audio-channel]')].map((row) =>
        row.getAttribute('data-audio-channel')
      )
    ).toEqual(['ui', 'music']);
  });

  it('a game with no ambient bed simply omits it', () => {
    const { ambientEnabled, ambientVolume, ...noAmbient } = fullValue;
    void ambientEnabled;
    void ambientVolume;
    const { container } = render(
      <AudioSettingsFields value={noAmbient} {...legacyHandlers} />
    );
    expect(
      container.querySelector('[data-audio-channel="ambient"]')
    ).toBeNull();
    expect(
      container.querySelector('.kglab-audio-settings-summary')?.textContent
    ).toBe('Current preference: Master 100%, Music 70%, SFX 80%, UI 80%.');
  });

  it('new channel handlers fire', () => {
    const onMasterVolumeChange = vi.fn();
    const onUiEnabledChange = vi.fn();
    const { container } = render(
      <AudioSettingsFields
        value={fullValue}
        {...legacyHandlers}
        onMasterVolumeChange={onMasterVolumeChange}
        onUiEnabledChange={onUiEnabledChange}
      />
    );
    const masterSlider = container.querySelector(
      '[data-audio-channel="master"] input[type="range"]'
    )!;
    fireEvent.change(masterSlider, { target: { value: '25' } });
    expect(onMasterVolumeChange).toHaveBeenCalledWith(25);

    const uiToggle = container.querySelector(
      '[data-audio-channel="ui"] input[type="checkbox"]'
    )!;
    fireEvent.click(uiToggle);
    expect(onUiEnabledChange).toHaveBeenCalledWith(false);
  });

  it('a rendered channel with no handler does not throw', () => {
    const { container } = render(
      <AudioSettingsFields value={fullValue} {...legacyHandlers} />
    );
    const ambientToggle = container.querySelector(
      '[data-audio-channel="ambient"] input[type="checkbox"]'
    )!;
    expect(() => fireEvent.click(ambientToggle)).not.toThrow();
  });

  it('a disabled channel disables its volume slider', () => {
    const { container } = render(
      <AudioSettingsFields
        value={{ ...fullValue, uiEnabled: false }}
        {...legacyHandlers}
      />
    );
    const uiSlider = container.querySelector<HTMLInputElement>(
      '[data-audio-channel="ui"] input[type="range"]'
    )!;
    expect(uiSlider.disabled).toBe(true);
  });

  it('falls back to the built-in label and hint per channel', () => {
    const { container } = render(
      <AudioSettingsFields value={fullValue} {...legacyHandlers} />
    );
    const ambient = container.querySelector('[data-audio-channel="ambient"]');
    expect(
      ambient?.querySelector('.kglab-audio-settings-toggle-label')?.textContent
    ).toContain('Ambient');
    expect(
      ambient?.querySelector('.kglab-audio-settings-hint')?.textContent
    ).toContain('Background beds');
  });

  it('per-channel label and hint overrides win', () => {
    const { container } = render(
      <AudioSettingsFields
        value={fullValue}
        {...legacyHandlers}
        masterLabel="Everything"
        masterHint="One knob to rule them all."
        uiLabel="Interface"
        uiHint="Buttons and toggles."
      />
    );
    const master = container.querySelector('[data-audio-channel="master"]');
    expect(
      master?.querySelector('.kglab-audio-settings-toggle-label')?.textContent
    ).toContain('Everything');
    expect(
      master?.querySelector('.kglab-audio-settings-hint')?.textContent
    ).toBe('One knob to rule them all.');
    expect(
      container.querySelector(
        '[data-audio-channel="ui"] .kglab-audio-settings-hint'
      )?.textContent
    ).toBe('Buttons and toggles.');
  });

  it('volumeLabel applies to every rendered channel', () => {
    const { container } = render(
      <AudioSettingsFields
        value={fullValue}
        {...legacyHandlers}
        volumeLabel="Level"
      />
    );
    const labels = [
      ...container.querySelectorAll('.kglab-audio-settings-volume-label'),
    ].map((node) => node.textContent);
    expect(labels).toHaveLength(5);
    for (const label of labels) expect(label).toContain('Level');
  });

  it('a channels prop can name a channel the value does not define', () => {
    const { container } = render(
      <AudioSettingsFields
        value={legacyValue}
        channels={['ambient']}
        {...legacyHandlers}
      />
    );
    const ambient = container.querySelector('[data-audio-channel="ambient"]');
    const toggle = ambient?.querySelector<HTMLInputElement>(
      'input[type="checkbox"]'
    );
    const slider = ambient?.querySelector<HTMLInputElement>(
      'input[type="range"]'
    );
    expect(toggle?.checked).toBe(true);
    expect(slider?.value).toBe('100');
    expect(
      container.querySelector('.kglab-audio-settings-summary')?.textContent
    ).toBe('Current preference: Music 70%, SFX 80%.');
  });

  it('summarizes a disabled channel as off', () => {
    expect(
      formatAudioSettingsSummary({ ...fullValue, ambientEnabled: false })
    ).toBe(
      'Master 100%, Music 70%, Ambient off, SFX 80%, UI 80%.'.slice(0, -1)
    );
  });
});
