import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LocateResetHelpToolbar } from './locate-reset-help-toolbar.tsx';

describe('LocateResetHelpToolbar', () => {
  it('renders locate, reset, and help controls and routes each click', async () => {
    const user = userEvent.setup();
    const onLocate = vi.fn();
    const onReset = vi.fn();
    const onHelp = vi.fn();

    render(
      <LocateResetHelpToolbar
        isLocating={false}
        onLocate={onLocate}
        onReset={onReset}
        onHelp={onHelp}
        locateAriaLabel="Locate"
        resetAriaLabel="Reset"
        helpAriaLabel="Help"
      />
    );

    await user.click(screen.getByRole('button', { name: 'Locate' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await user.click(screen.getByRole('button', { name: 'Help' }));

    expect(onLocate).toHaveBeenCalledTimes(1);
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(onHelp).toHaveBeenCalledTimes(1);
  });

  it('disables the locate control while locating', async () => {
    const user = userEvent.setup();
    const onLocate = vi.fn();

    render(
      <LocateResetHelpToolbar
        isLocating
        onLocate={onLocate}
        onReset={vi.fn()}
        onHelp={vi.fn()}
        locateAriaLabel="Locate"
      />
    );

    const button = screen.getByRole('button', { name: 'Locate' });
    expect(button).toBeDisabled();

    await user.click(button);

    expect(onLocate).not.toHaveBeenCalled();
  });

  it('forwards hover titles when no aria labels are supplied', () => {
    render(
      <LocateResetHelpToolbar
        isLocating={false}
        onLocate={vi.fn()}
        onReset={vi.fn()}
        onHelp={vi.fn()}
        locateTitle="Find me"
        resetTitle="Start over"
        helpTitle="What is this?"
      />
    );

    expect(screen.getByTitle('Find me')).toBeInTheDocument();
    expect(screen.getByTitle('Start over')).toBeInTheDocument();
    expect(screen.getByTitle('What is this?')).toBeInTheDocument();
  });
});
