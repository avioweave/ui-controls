import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AudioTransport, formatTransportTime } from './audio-transport.tsx';

describe('formatTransportTime', () => {
  it('floors to the second the transport is in', () => {
    expect(formatTransportTime(0)).toBe('0:00');
    expect(formatTransportTime(999)).toBe('0:00');
    expect(formatTransportTime(61_000)).toBe('1:01');
  });

  it('reads unknown for a missing or infinite position', () => {
    expect(formatTransportTime(null)).toBe('--:--');
    expect(formatTransportTime(undefined)).toBe('--:--');
    expect(formatTransportTime(Number.POSITIVE_INFINITY)).toBe('--:--');
    expect(formatTransportTime(-5_000)).toBe('0:00');
  });
});

describe('AudioTransport', () => {
  it('renders with no optional props and emits play intent', async () => {
    const user = userEvent.setup();
    const onPlay = vi.fn();
    const onPause = vi.fn();

    render(
      <AudioTransport playing={false} onPlay={onPlay} onPause={onPause} />
    );

    const region = screen.getByRole('region', { name: 'Audio transport' });
    expect(region).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Stop' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Mute' })).toBeNull();
    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.getByText('0:00')).toBeInTheDocument();
    expect(screen.getByText('--:--')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Play' }));
    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(onPause).not.toHaveBeenCalled();
  });

  it('renders with every optional prop set', async () => {
    const user = userEvent.setup();
    const onPlay = vi.fn();
    const onPause = vi.fn();
    const onStop = vi.fn();
    const onSeek = vi.fn();
    const onVolumeChange = vi.fn();
    const onMutedChange = vi.fn();

    render(
      <AudioTransport
        playing
        onPlay={onPlay}
        onPause={onPause}
        onStop={onStop}
        elapsedMs={65_000}
        durationMs={180_000}
        onSeek={onSeek}
        volume={40}
        onVolumeChange={onVolumeChange}
        muted={false}
        onMutedChange={onMutedChange}
        title="Night Shift — Kognabo Radio"
        status="Autoplay blocked, press play to rejoin."
        statusTone="warning"
        disabled={false}
        buffering={false}
        label="Station transport"
        playLabel="Resume"
        pauseLabel="Hold"
        stopLabel="Leave"
        seekLabel="Scrub"
        volumeLabel="Level"
        muteLabel="Silence"
        unmuteLabel="Restore"
        className="extra"
      />
    );

    const region = screen.getByRole('region', { name: 'Station transport' });
    expect(region).toHaveClass('kglab-audio-transport', 'extra');
    expect(screen.getByText('Night Shift — Kognabo Radio')).toBeInTheDocument();
    expect(screen.getByText('1:05')).toBeInTheDocument();
    expect(screen.getByText('3:00')).toBeInTheDocument();
    expect(
      screen.getByText('Autoplay blocked, press play to rejoin.')
    ).toHaveClass('kglab-audio-transport-status-warning');
    expect(screen.getByText('Level 40%')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Hold' }));
    expect(onPause).toHaveBeenCalledTimes(1);
    expect(onPlay).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Leave' }));
    expect(onStop).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Silence' }));
    expect(onMutedChange).toHaveBeenCalledWith(true);
  });

  it('exposes a seekable slider only when a seek handler is given', () => {
    const onSeek = vi.fn();

    const { rerender } = render(
      <AudioTransport
        playing={false}
        onPlay={vi.fn()}
        onPause={vi.fn()}
        elapsedMs={30_000}
        durationMs={120_000}
      />
    );

    const progress = screen.getByRole('progressbar', { name: 'Seek' });
    expect(progress).toHaveAttribute('aria-valuenow', '30000');
    expect(progress).toHaveAttribute('aria-valuemax', '120000');

    rerender(
      <AudioTransport
        playing={false}
        onPlay={vi.fn()}
        onPause={vi.fn()}
        elapsedMs={30_000}
        durationMs={120_000}
        onSeek={onSeek}
      />
    );

    const slider = screen.getByRole('slider', { name: 'Seek' });
    expect(slider).toHaveAttribute('aria-valuetext', '0:30 of 2:00');
    expect(screen.queryByRole('progressbar')).toBeNull();

    fireEvent.change(slider, { target: { value: '45000' } });
    expect(onSeek).toHaveBeenCalledWith(45_000);
  });

  it('is keyboard operable from the play button through to volume', async () => {
    const user = userEvent.setup();
    const onPlay = vi.fn();
    const onStop = vi.fn();
    const onVolumeChange = vi.fn();

    render(
      <AudioTransport
        playing={false}
        onPlay={onPlay}
        onPause={vi.fn()}
        onStop={onStop}
        volume={50}
        onVolumeChange={onVolumeChange}
      />
    );

    await user.tab();
    expect(screen.getByRole('button', { name: 'Play' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onPlay).toHaveBeenCalledTimes(1);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Stop' })).toHaveFocus();
    await user.keyboard(' ');
    expect(onStop).toHaveBeenCalledTimes(1);

    // jsdom does not implement arrow-key stepping on a range input, so the
    // keyboard assertion here is that the slider is reachable and focusable;
    // the value change is covered by a change event.
    await user.tab();
    const volume = screen.getByRole('slider', { name: /Volume/u });
    expect(volume).toHaveFocus();
    fireEvent.change(volume, { target: { value: '51' } });
    expect(onVolumeChange).toHaveBeenCalledWith(51);
  });

  it('falls back to an indeterminate bar for a live or buffering stream', () => {
    const { rerender } = render(
      <AudioTransport
        playing
        onPlay={vi.fn()}
        onPause={vi.fn()}
        elapsedMs={95_000}
        durationMs={null}
      />
    );

    const live = screen.getByRole('progressbar');
    expect(live).not.toHaveAttribute('aria-valuenow');
    expect(screen.getByText('1:35')).toBeInTheDocument();
    expect(screen.getByText('--:--')).toBeInTheDocument();

    rerender(
      <AudioTransport
        playing
        onPlay={vi.fn()}
        onPause={vi.fn()}
        elapsedMs={10_000}
        durationMs={60_000}
        buffering
      />
    );

    expect(screen.getByRole('region')).toHaveClass(
      'kglab-audio-transport-buffering'
    );
    expect(screen.getByRole('progressbar')).not.toHaveAttribute(
      'aria-valuenow'
    );
  });

  it('clamps elapsed past the duration and disables every control', () => {
    render(
      <AudioTransport
        playing
        onPlay={vi.fn()}
        onPause={vi.fn()}
        onStop={vi.fn()}
        onSeek={vi.fn()}
        elapsedMs={999_000}
        durationMs={60_000}
        volume={70}
        onVolumeChange={vi.fn()}
        muted
        onMutedChange={vi.fn()}
        disabled
      />
    );

    expect(screen.getAllByText('1:00')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Stop' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Unmute' })).toBeDisabled();
    expect(screen.getByRole('slider', { name: 'Seek' })).toBeDisabled();
    expect(screen.getByRole('slider', { name: /Volume/u })).toBeDisabled();
  });

  it('ignores a non-positive duration', () => {
    render(
      <AudioTransport
        playing={false}
        onPlay={vi.fn()}
        onPause={vi.fn()}
        onSeek={vi.fn()}
        elapsedMs={5_000}
        durationMs={0}
      />
    );

    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.getByText('--:--')).toBeInTheDocument();
  });
});
