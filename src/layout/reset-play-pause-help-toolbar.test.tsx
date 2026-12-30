import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ResetPlayPauseHelpToolbar } from './reset-play-pause-help-toolbar.tsx';

describe('ResetPlayPauseHelpToolbar', () => {
  it('shows the pause affordance while running and toggles it', async () => {
    const user = userEvent.setup();
    const onTogglePaused = vi.fn();

    render(
      <ResetPlayPauseHelpToolbar
        paused={false}
        onReset={vi.fn()}
        onTogglePaused={onTogglePaused}
        onHelp={vi.fn()}
        pauseAriaLabel="Pause"
      />
    );

    await user.click(screen.getByRole('button', { name: 'Pause' }));

    expect(onTogglePaused).toHaveBeenCalledTimes(1);
  });

  it('shows the play affordance while paused', () => {
    render(
      <ResetPlayPauseHelpToolbar
        paused
        onReset={vi.fn()}
        onTogglePaused={vi.fn()}
        onHelp={vi.fn()}
        playAriaLabel="Play"
      />
    );

    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('routes reset and help clicks', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    const onHelp = vi.fn();

    render(
      <ResetPlayPauseHelpToolbar
        paused={false}
        onReset={onReset}
        onTogglePaused={vi.fn()}
        onHelp={onHelp}
        resetAriaLabel="Reset"
        helpAriaLabel="Help"
      />
    );

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await user.click(screen.getByRole('button', { name: 'Help' }));

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(onHelp).toHaveBeenCalledTimes(1);
  });

  it('forwards hover titles for reset, play, pause, and help', () => {
    const { rerender } = render(
      <ResetPlayPauseHelpToolbar
        paused={false}
        onReset={vi.fn()}
        onTogglePaused={vi.fn()}
        onHelp={vi.fn()}
        resetTitle="Start over"
        playTitle="Resume run"
        pauseTitle="Hold run"
        helpTitle="What is this?"
      />
    );

    expect(screen.getByTitle('Hold run')).toBeInTheDocument();
    expect(screen.getByTitle('Start over')).toBeInTheDocument();
    expect(screen.getByTitle('What is this?')).toBeInTheDocument();

    rerender(
      <ResetPlayPauseHelpToolbar
        paused
        onReset={vi.fn()}
        onTogglePaused={vi.fn()}
        onHelp={vi.fn()}
        resetTitle="Start over"
        playTitle="Resume run"
        pauseTitle="Hold run"
        helpTitle="What is this?"
      />
    );

    expect(screen.getByTitle('Resume run')).toBeInTheDocument();
  });
});
