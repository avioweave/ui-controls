import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorFallbackPanel } from './error-fallback-panel.tsx';
import { stubProperty } from '../../testing/stub-property.ts';

function setClipboard(clipboard: unknown) {
  stubProperty(navigator, 'clipboard', clipboard);
}

function setExecCommand(execCommand: unknown) {
  stubProperty(document, 'execCommand', execCommand);
}

describe('ErrorFallbackPanel', () => {
  afterEach(() => {
    // stubProperty restores navigator.clipboard and document.execCommand from
    // the global afterEach, so resetting them here would re-add them.
    vi.restoreAllMocks();
  });

  it('renders the generic error fallback panel', () => {
    render(<ErrorFallbackPanel error="Plain failure" />);

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('Plain failure')).toBeInTheDocument();
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Retry' })
    ).not.toBeInTheDocument();
  });

  it('renders every supplied label and calls the retry handler', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <ErrorFallbackPanel
        error="Plain failure"
        title="Lab failed"
        eyebrow="Fatal"
        summary="The lab could not start."
        retryLabel="Try again"
        onRetry={onRetry}
        detailsButtonLabel="Show details"
        copyButtonLabel="Copy report"
      />
    );

    expect(screen.getByText('Lab failed')).toBeInTheDocument();
    expect(screen.getByText('Fatal')).toBeInTheDocument();
    expect(screen.getByText('The lab could not start.')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Copy report' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Show details' })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('opens a details dialog with the formatted error', async () => {
    const user = userEvent.setup();

    render(
      <ErrorFallbackPanel error={new Error('Boom')} detailsTitle="Raw error" />
    );

    await user.click(screen.getByRole('button', { name: 'View details' }));

    expect(screen.getByText('Raw error')).toBeInTheDocument();
    expect(
      document.querySelector('.kglab-error-details')?.textContent
    ).toContain('Boom');
  });

  it('reports a successful clipboard copy', async () => {
    const user = userEvent.setup();
    let resolveWrite: (() => void) | undefined;
    const writeText = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveWrite = resolve;
        })
    );
    setClipboard({ writeText });

    render(<ErrorFallbackPanel error="Plain failure" />);

    await user.click(screen.getByRole('button', { name: 'Copy details' }));

    expect(screen.getByRole('button', { name: 'Copying...' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );

    // Switched off, not removed from the keyboard: the button the user pressed
    // is the one that goes inert, and a disabled element loses focus.
    const copying = screen.getByRole('button', { name: 'Copying...' });
    copying.focus();
    expect(document.activeElement).toBe(copying);

    // Without this the optional call below is a silent no-op and the findBy
    // poll below burns its full timeout before failing.
    expect(writeText).toHaveBeenCalledOnce();
    resolveWrite?.();

    expect(
      await screen.findByText('Error details copied to clipboard.')
    ).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining('Plain failure')
    );
  });

  it('reports a rejected clipboard write as a failure', async () => {
    const user = userEvent.setup();
    setClipboard({
      writeText: vi.fn(() => Promise.reject(new Error('denied'))),
    });

    render(<ErrorFallbackPanel error="Plain failure" />);

    await user.click(screen.getByRole('button', { name: 'Copy details' }));

    expect(
      await screen.findByText(/Clipboard access failed/u)
    ).toBeInTheDocument();
  });

  it('falls back to a hidden textarea when the clipboard API is unavailable', async () => {
    const user = userEvent.setup();
    setClipboard(undefined);
    const execCommand = vi.fn(() => true);
    setExecCommand(execCommand);

    render(<ErrorFallbackPanel error="Plain failure" />);

    await user.click(screen.getByRole('button', { name: 'Copy details' }));

    await waitFor(() => {
      expect(
        screen.getByText('Error details copied to clipboard.')
      ).toBeInTheDocument();
    });
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).not.toBeInTheDocument();
  });

  it('opens a details dialog with the default title', async () => {
    const user = userEvent.setup();

    render(<ErrorFallbackPanel error={new Error('Oops')} />);

    await user.click(screen.getByRole('button', { name: 'View details' }));

    expect(screen.getByText('Error details')).toBeInTheDocument();
  });

  it('reports a failed fallback copy', async () => {
    const user = userEvent.setup();
    setClipboard({});
    setExecCommand(vi.fn(() => false));

    render(<ErrorFallbackPanel error="Plain failure" />);

    await user.click(screen.getByRole('button', { name: 'Copy details' }));

    await waitFor(() => {
      expect(screen.getByText(/Clipboard access failed/u)).toBeInTheDocument();
    });
  });
});
