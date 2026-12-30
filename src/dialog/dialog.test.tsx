import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ModalDialog } from './dialog.tsx';
import { enterDismissable } from '../internal/dismiss-stack.ts';

describe('modal dialog', () => {
  it('closes on escape and returns focus to opener', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    function Harness() {
      const [open, setOpen] = useState(false);

      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open dialog
          </button>
          {open ? (
            <ModalDialog
              title="Demo dialog"
              titleId="demo-dialog-title"
              onClose={() => {
                onClose();
                setOpen(false);
              }}
            >
              <button type="button">First action</button>
              <button type="button">Second action</button>
            </ModalDialog>
          ) : null}
        </>
      );
    }

    render(<Harness />);

    const opener = screen.getByRole('button', { name: 'Open dialog' });
    await user.click(opener);

    expect(
      screen.getByRole('dialog', { name: 'Demo dialog' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();

    await user.keyboard('{Tab}');
    expect(screen.getByRole('button', { name: 'First action' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });
});

describe('modal dialog focus trap', () => {
  function renderDialog(onClose = vi.fn()) {
    render(
      <ModalDialog
        title="Demo dialog"
        titleId="demo-dialog-title"
        onClose={onClose}
      >
        <button type="button">First action</button>
        <button type="button">Second action</button>
      </ModalDialog>
    );

    return {
      onClose,
      closeButton: screen.getByRole('button', { name: 'Close dialog' }),
      firstAction: screen.getByRole('button', { name: 'First action' }),
      lastAction: screen.getByRole('button', { name: 'Second action' }),
    };
  }

  it('leaves a modified Tab and Escape to the browser', async () => {
    const user = userEvent.setup();
    const { onClose, closeButton, lastAction } = renderDialog();

    lastAction.focus();
    await user.keyboard('{Control>}{Tab}{/Control}');
    await user.keyboard('{Control>}{Escape}{/Control}');

    // Unmodified, Tab from the last element wraps to the close button and
    // Escape closes. With Ctrl held the trap does neither - focus leaves the
    // dialog, which is what a browser-level Ctrl+Tab would have wanted.
    expect(document.activeElement).not.toBe(closeButton);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('wraps forward from the last focusable element to the first', async () => {
    const user = userEvent.setup();
    const { closeButton, lastAction } = renderDialog();

    lastAction.focus();
    await user.keyboard('{Tab}');

    expect(closeButton).toHaveFocus();
  });

  it('wraps backward from the first focusable element to the last', async () => {
    const user = userEvent.setup();
    const { closeButton, lastAction } = renderDialog();

    closeButton.focus();
    await user.keyboard('{Shift>}{Tab}{/Shift}');

    expect(lastAction).toHaveFocus();
  });

  it('pulls focus back into the dialog when it has escaped', async () => {
    const user = userEvent.setup();
    const outsideButton = document.createElement('button');
    document.body.appendChild(outsideButton);
    const { lastAction } = renderDialog();

    outsideButton.focus();
    await user.keyboard('{Shift>}{Tab}{/Shift}');

    expect(lastAction).toHaveFocus();

    outsideButton.remove();
  });

  it('leaves other keys alone', async () => {
    const user = userEvent.setup();
    const { onClose, firstAction } = renderDialog();

    firstAction.focus();
    await user.keyboard('a');

    expect(firstAction).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('prevents tab when no focusable elements exist', async () => {
    const user = userEvent.setup();

    render(
      <ModalDialog
        title="Empty dialog"
        titleId="empty-dialog-title"
        onClose={vi.fn()}
      >
        <p>No buttons here</p>
      </ModalDialog>
    );

    const closeButton = screen.getByRole('button', { name: 'Close dialog' });
    closeButton.focus();
    closeButton.setAttribute('disabled', '');

    await user.keyboard('{Tab}');
    expect(document.activeElement?.tagName).not.toBe('BODY');
  });
});

describe('modal dialog customization', () => {
  it('uses custom close label and title', () => {
    render(
      <ModalDialog
        title="Custom"
        titleId="custom-id"
        onClose={vi.fn()}
        closeAriaLabel="Dismiss"
        closeTitle="Close window"
      >
        <p>Content</p>
      </ModalDialog>
    );

    const closeBtn = screen.getByRole('button', { name: 'Dismiss' });
    expect(closeBtn).toBeInTheDocument();
    expect(closeBtn).toHaveAttribute('title', 'Close window');
  });

  it('closes when clicking the backdrop', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <ModalDialog title="Backdrop" titleId="backdrop-id" onClose={onClose}>
        <p>Content</p>
      </ModalDialog>
    );

    const backdrop = screen.getByRole('presentation');
    await user.click(backdrop);
    expect(onClose).toHaveBeenCalled();
  });
  /**
   * `Ctrl+Tab` changes browser tabs and must leave the trap alone; `Shift` is
   * not asked about, because `Shift+Tab` is half of what the trap is for.
   */

  it('does not close on the Escape that dismisses an IME candidate', () => {
    const onClose = vi.fn();

    render(
      <ModalDialog title="Demo" titleId="demo" onClose={onClose}>
        <input aria-label="Name" />
      </ModalDialog>
    );

    window.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        isComposing: true,
        bubbles: true,
      })
    );

    expect(onClose).not.toHaveBeenCalled();
  });

  it('still closes on Escape with focus in its own text field', () => {
    const onClose = vi.fn();

    render(
      <ModalDialog title="Demo" titleId="demo" onClose={onClose}>
        <input aria-label="Name" />
      </ModalDialog>
    );

    // The text-entry guard is deliberately not applied to dismissals: this is
    // the behaviour it would have broken.
    screen.getByLabelText('Name').focus();
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );

    expect(onClose).toHaveBeenCalledOnce();
  });
  /** #330: a nested layer claiming the ring took it from this dialog. */
  it('keeps trapping Tab under a layer that only borrows Escape', async () => {
    const user = userEvent.setup();

    function Popover() {
      const ref = useRef<HTMLDivElement>(null);
      useEffect(() => {
        const element = ref.current;
        if (element === null) return;
        const layer = enterDismissable(element);
        return () => layer.release();
      }, []);
      return (
        <div ref={ref}>
          <button type="button">in the popover</button>
        </div>
      );
    }

    render(
      <ModalDialog onClose={vi.fn()} title="t" titleId="t">
        <button type="button">in the dialog</button>
        <Popover />
      </ModalDialog>
    );

    screen.getByText('in the popover').focus();
    await user.tab();

    // Wrapped to the close button rather than walking out of the modal. A
    // popover holds no focus ring of its own, so this dialog goes on holding
    // it - `isTopmostTrap` is what tells the two apart.
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: /close/i })
    );
  });
});
