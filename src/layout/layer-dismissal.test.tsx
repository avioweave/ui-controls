import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ModalDialog } from '../dialog/dialog.tsx';
import { ContextMenu } from './context-menu.tsx';
import { Popover } from './popover.tsx';
import { Tooltip } from './tooltip.tsx';
import { trappableElements } from '../internal/trap-tab-focus.ts';

/**
 * Escape belongs to one layer at a time.
 *
 * Every open popover, context menu, tooltip and dialog hears the same press -
 * some through `document`, some through a React handler a nested layer bubbles
 * into. These cover which one of them answers it.
 */

const items = [{ id: 'a', label: 'A', onSelect: vi.fn() }];

describe('Escape with two layers open', () => {
  it('closes the inner popover only', () => {
    const outer = vi.fn();
    const inner = vi.fn();

    render(
      <Popover
        open
        onOpenChange={outer}
        content={
          <Popover
            open
            onOpenChange={inner}
            content={<span>inner content</span>}
          >
            <button data-testid="inner-anchor">inner</button>
          </Popover>
        }
      >
        <button>outer</button>
      </Popover>
    );
    fireEvent.keyDown(screen.getByTestId('inner-anchor'), { key: 'Escape' });

    expect(inner).toHaveBeenCalledWith(false);
    expect(outer).not.toHaveBeenCalled();
  });

  it('closes the later of two context menus only', () => {
    const first = vi.fn();
    const second = vi.fn();

    render(
      <>
        <ContextMenu
          items={items}
          open
          position={{ x: 1, y: 1 }}
          onClose={first}
          menuLabel="First"
        />
        <ContextMenu
          items={items}
          open
          position={{ x: 2, y: 2 }}
          onClose={second}
          menuLabel="Second"
        />
      </>
    );
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });

  it('closes a context menu without closing the dialog it was opened from', () => {
    const closeMenu = vi.fn();
    const closeDialog = vi.fn();

    render(
      <ModalDialog title="Settings" titleId="settings" onClose={closeDialog}>
        <ContextMenu
          items={items}
          open
          position={{ x: 1, y: 1 }}
          onClose={closeMenu}
        />
      </ModalDialog>
    );
    fireEvent.keyDown(screen.getByRole('menuitem'), { key: 'Escape' });

    expect(closeMenu).toHaveBeenCalledTimes(1);
    expect(closeDialog).not.toHaveBeenCalled();
  });

  it('closes a popover without closing the dialog it was opened from', () => {
    const openChange = vi.fn();
    const closeDialog = vi.fn();

    render(
      <ModalDialog title="Settings" titleId="settings" onClose={closeDialog}>
        <Popover open onOpenChange={openChange} content={<span>c</span>}>
          <button data-testid="anchor">anchor</button>
        </Popover>
      </ModalDialog>
    );
    fireEvent.keyDown(screen.getByTestId('anchor'), { key: 'Escape' });

    expect(openChange).toHaveBeenCalledWith(false);
    expect(closeDialog).not.toHaveBeenCalled();
  });

  it('closes a context menu without closing the popover it is inside', () => {
    const openChange = vi.fn();
    const closeMenu = vi.fn();

    render(
      <Popover
        open
        onOpenChange={openChange}
        content={
          <ContextMenu
            items={items}
            open
            position={{ x: 1, y: 1 }}
            onClose={closeMenu}
          />
        }
      >
        <button data-testid="anchor">anchor</button>
      </Popover>
    );
    fireEvent.keyDown(screen.getByRole('menuitem'), { key: 'Escape' });

    expect(closeMenu).toHaveBeenCalledTimes(1);
    expect(openChange).not.toHaveBeenCalled();
  });

  it('closes a tooltip without closing the popover it is inside', () => {
    const openChange = vi.fn();

    render(
      <Popover
        open
        onOpenChange={openChange}
        content={
          <Tooltip content="what this does">
            <button data-testid="tip-anchor">help</button>
          </Tooltip>
        }
      >
        <button>anchor</button>
      </Popover>
    );
    const anchor = screen.getByTestId('tip-anchor');
    fireEvent.focus(anchor.parentElement!);
    fireEvent.keyDown(anchor, { key: 'Escape' });

    expect(
      screen.getByRole('tooltip', { hidden: true }).className
    ).not.toContain('kglab-tooltip-visible');
    expect(openChange).not.toHaveBeenCalled();
  });

  it('leaves the dialog trapping Tab while a popover inside it is open', () => {
    render(
      <ModalDialog title="Settings" titleId="settings" onClose={vi.fn()}>
        <button data-testid="last">last</button>
        <Popover open content={<span>c</span>}>
          <button data-testid="popover-anchor">anchor</button>
        </Popover>
      </ModalDialog>
    );

    // The popover is on top for Escape, but it holds no focus ring - so Tab
    // off the dialog's last control still wraps to the dialog's first.
    const focusable = screen.getAllByRole('button');
    focusable[focusable.length - 1]!.focus();
    fireEvent.keyDown(window, { key: 'Tab' });

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Close dialog' })
    );
  });

  it('still closes the only open layer', () => {
    const closeMenu = vi.fn();

    render(
      <ContextMenu
        items={items}
        open
        position={{ x: 1, y: 1 }}
        onClose={closeMenu}
      />
    );
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(closeMenu).toHaveBeenCalledTimes(1);
  });
});

/**
 * A dialog's Tab order, when a popover is one of the things inside it.
 *
 * Until #333 the trap filtered on `closest('[role="dialog"]') === layer`, and
 * because a `Popover` is itself `role="dialog"` that excluded its contents
 * whether it was open or shut - by accident, for a reason that had nothing to
 * do with either. Keying the boundary on `trapsFocus` fixed the open case and
 * exposed the shut one, which was never the trap's to fix: `Popover` renders
 * its content unconditionally so it can fade (#334).
 */
describe('a popover inside a modal dialog', () => {
  const ring = () =>
    trappableElements(
      document.querySelector<HTMLElement>('[role="dialog"][aria-modal="true"]')!
    ).map((one) => one.textContent);

  const dialogWith = (open: boolean) => (
    <ModalDialog title="Settings" titleId="settings" onClose={vi.fn()}>
      <button>before</button>
      <Popover open={open} content={<button>in popover</button>}>
        <button>trigger</button>
      </Popover>
      <button>after</button>
    </ModalDialog>
  );

  it('offers what the user just opened', () => {
    render(dialogWith(true));

    expect(ring()).toContain('in popover');
  });

  it('does not offer what is shut', () => {
    render(dialogWith(false));

    expect(ring()).not.toContain('in popover');
    expect(ring()).toEqual(
      expect.arrayContaining(['before', 'trigger', 'after'])
    );
  });
});
