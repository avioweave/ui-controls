import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Popover } from './popover.tsx';
import { stubProperty } from '../../testing/stub-property.ts';

describe('Popover', () => {
  it('restores focus after a blank-area dismissal', async () => {
    vi.useFakeTimers();
    try {
      render(
        <>
          <Popover content={<button type="button">Inside</button>}>
            <button type="button">Toggle</button>
          </Popover>
          <div data-testid="blank" />
        </>
      );

      const toggle = screen.getByRole('button', { name: 'Toggle' });
      toggle.focus();
      fireEvent.click(toggle);
      const inside = screen.getByRole('button', { name: 'Inside' });
      inside.focus();

      fireEvent.mouseDown(screen.getByTestId('blank'));
      // The default action blurs whichever element holds the ring when the
      // event finishes; jsdom does not perform this default action itself.
      (document.activeElement as HTMLElement | null)?.blur();
      await act(async () => {
        await vi.runAllTimersAsync();
      });

      expect(document.activeElement).toBe(toggle);
    } finally {
      vi.useRealTimers();
    }
  });
  it('cancels a pending blank dismissal when it unmounts', async () => {
    vi.useFakeTimers();
    try {
      const onOpenChange = vi.fn();
      const { unmount } = render(
        <Popover
          open
          onOpenChange={onOpenChange}
          content={<button type="button">Inside</button>}
        >
          <button type="button">Toggle</button>
        </Popover>
      );

      fireEvent.mouseDown(document.body);
      unmount();
      await act(async () => {
        await vi.runAllTimersAsync();
      });

      expect(onOpenChange).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
  /** Two blank mousedowns before either timer runs leave two ids; cleanup
   * only ever holds the last one, so the first has to be cleared on the way in. */
  it('cancels every pending blank dismissal when it unmounts', async () => {
    vi.useFakeTimers();
    try {
      const onOpenChange = vi.fn();
      const { unmount } = render(
        <Popover
          open
          onOpenChange={onOpenChange}
          content={<button type="button">Inside</button>}
        >
          <button type="button">Toggle</button>
        </Popover>
      );

      fireEvent.mouseDown(document.body);
      fireEvent.mouseDown(document.body);
      unmount();
      await act(async () => {
        await vi.runAllTimersAsync();
      });

      expect(onOpenChange).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('renders with role dialog and aria-label', () => {
    render(
      <Popover content={<p>Rich content</p>}>
        <button type="button">Open</button>
      </Popover>
    );

    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-label', 'Popover');
  });

  it('is inert while closed and interactive while open', async () => {
    // A closed popover stays mounted for the fade, so `opacity: 0` is all that
    // hides it - its controls keep `tabIndex` 0 and Tab lands on something
    // that is not on screen (#334). `inert` is the attribute that says a
    // subtree is out of the keyboard's and the a11y tree's reach.
    const user = userEvent.setup();

    render(
      <Popover content={<button type="button">Inside</button>}>
        <button type="button">Toggle</button>
      </Popover>
    );

    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveAttribute('inert');

    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(dialog).not.toHaveAttribute('inert');

    await user.keyboard('{Escape}');
    expect(dialog).toHaveAttribute('inert');
  });

  it('takes focus back to the trigger when it closes under it', async () => {
    // jsdom does not implement `inert`, and a real browser unwinds focus out
    // of one to `<body>` - which is nowhere to be. Either way the popover has
    // to say where focus goes, and the trigger is where the user was.
    const user = userEvent.setup();

    render(
      <Popover content={<button type="button">Inside</button>}>
        <button type="button">Toggle</button>
      </Popover>
    );

    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    const inside = screen.getByRole('button', { name: 'Inside' });
    inside.focus();
    expect(document.activeElement).toBe(inside);

    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Toggle' })
    );
  });

  it('leaves focus on the control that dismissed it', async () => {
    // The restore is save-and-return, so it has to lose to a real focus move.
    // Escape cannot be the case here: the handler is on the anchor, so a press
    // with focus across the page never reaches this popover at all, and a test
    // written that way passes without the popover doing anything. Clicking
    // something else is the path that both closes it and names where focus
    // goes, and the two must not fight.
    const user = userEvent.setup();

    render(
      <>
        <Popover content={<button type="button">Inside</button>}>
          <button type="button">Toggle</button>
        </Popover>
        <button type="button">Elsewhere</button>
      </>
    );

    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.getByRole('dialog', { hidden: true })).not.toHaveAttribute(
      'inert'
    );

    const elsewhere = screen.getByRole('button', { name: 'Elsewhere' });
    await user.click(elsewhere);

    expect(screen.getByRole('dialog', { hidden: true })).toHaveAttribute(
      'inert'
    );
    expect(document.activeElement).toBe(elsewhere);
  });

  it('leaves focus alone when it closes with the ring outside it', () => {
    // A popover takes no focus and traps none, so tabbing out of an open one
    // and leaving it open is ordinary - and then it is not this layer's ring
    // to hand back. Restoring unconditionally pulls a keyboard user off
    // whatever they moved to the moment a parent closes it, which is a
    // keystroke's worth of typing lost in a field the popover never touched.
    //
    // Driven by the `open` prop rather than a click: a click is itself a
    // focus move and would land on the thing that closed it, so it cannot
    // tell an unconditional restore from a declining one.
    const view = (open: boolean) => (
      <>
        <Popover
          open={open}
          onOpenChange={vi.fn()}
          content={<button type="button">Inside</button>}
        >
          <button type="button">Toggle</button>
        </Popover>
        <input aria-label="Field" />
      </>
    );

    const { rerender } = render(view(false));
    const toggle = screen.getByRole('button', { name: 'Toggle' });
    act(() => toggle.focus());

    rerender(view(true));
    const field = screen.getByLabelText('Field');
    act(() => field.focus());
    expect(document.activeElement).toBe(field);

    rerender(view(false));

    expect(screen.getByRole('dialog', { hidden: true })).toHaveAttribute(
      'inert'
    );
    expect(document.activeElement).toBe(field);
  });

  it('takes focus back when a parent closes it with the ring inside', () => {
    // The other side of the same rule, on the same path: the popover did hold
    // the ring, so closing it still has to say where focus goes rather than
    // leaving it on a subtree that just went `inert`.
    const view = (open: boolean) => (
      <>
        <Popover
          open={open}
          onOpenChange={vi.fn()}
          content={<button type="button">Inside</button>}
        >
          <button type="button">Toggle</button>
        </Popover>
        <input aria-label="Field" />
      </>
    );

    const { rerender } = render(view(false));
    const toggle = screen.getByRole('button', { name: 'Toggle' });
    act(() => toggle.focus());

    rerender(view(true));
    act(() => screen.getByRole('button', { name: 'Inside' }).focus());

    rerender(view(false));

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Toggle' })
    );
  });

  it('gives the ring up when the user tabs out of an open popover', () => {
    // The half of the same rule that a `focusin`-only tracker gets wrong: the
    // ring came in and then left again under the user's own hands, so the
    // popover is not holding it when it closes. A `relatedTarget` names where
    // focus went, which is how this is told apart from the `inert` unwind at
    // close - that one goes nowhere and must not count as the user choosing
    // to leave.
    const view = (open: boolean) => (
      <>
        <Popover
          open={open}
          onOpenChange={vi.fn()}
          content={<button type="button">Inside</button>}
        >
          <button type="button">Toggle</button>
        </Popover>
        <input aria-label="Field" />
      </>
    );

    const { rerender } = render(view(false));
    act(() => screen.getByRole('button', { name: 'Toggle' }).focus());

    rerender(view(true));
    act(() => screen.getByRole('button', { name: 'Inside' }).focus());
    const field = screen.getByLabelText('Field');
    act(() => field.focus());

    rerender(view(false));

    expect(document.activeElement).toBe(field);
  });

  it('starts each open with the ring outside it again', () => {
    // The tracker is state that outlives one open/close cycle, so it has to be
    // answered afresh each time. Without the reset, a popover that held the
    // ring last time it was open goes on claiming it: open, use it, close,
    // reopen, then move away - and closing yanks focus back on the strength of
    // the *previous* visit.
    const view = (open: boolean) => (
      <>
        <Popover
          open={open}
          onOpenChange={vi.fn()}
          content={<button type="button">Inside</button>}
        >
          <button type="button">Toggle</button>
        </Popover>
        <input aria-label="Field" />
      </>
    );

    const { rerender } = render(view(false));
    act(() => screen.getByRole('button', { name: 'Toggle' }).focus());

    rerender(view(true));
    act(() => screen.getByRole('button', { name: 'Inside' }).focus());
    rerender(view(false));

    rerender(view(true));
    const field = screen.getByLabelText('Field');
    act(() => field.focus());
    rerender(view(false));

    expect(document.activeElement).toBe(field);
  });

  it('keeps the ring when focus leaves for nothing at all', () => {
    // `relatedTarget` is the whole rule. Focus going to `null` is not the user
    // choosing somewhere else to be: in a browser it is the `inert` unwind at
    // close, and here it is a blur to `<body>`. Treating it as leaving would
    // make the popover decline the restore in exactly the case #334 asks it to
    // rescue - the ring was inside, and it now points at nowhere.
    const view = (open: boolean) => (
      <Popover
        open={open}
        onOpenChange={vi.fn()}
        content={<button type="button">Inside</button>}
      >
        <button type="button">Toggle</button>
      </Popover>
    );

    const { rerender } = render(view(false));
    const toggle = screen.getByRole('button', { name: 'Toggle' });
    act(() => toggle.focus());

    rerender(view(true));
    const inside = screen.getByRole('button', { name: 'Inside' });
    act(() => inside.focus());
    // No `relatedTarget`, which is what the attribute's own unwind looks like.
    act(() => inside.blur());
    expect(document.activeElement).toBe(document.body);

    rerender(view(false));

    expect(document.activeElement).toBe(toggle);
  });

  it('toggles open on click', async () => {
    const user = userEvent.setup();

    render(
      <Popover content={<p>Details</p>}>
        <button type="button">Toggle</button>
      </Popover>
    );

    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).not.toHaveClass('kglab-popover-visible');

    await user.click(screen.getByText('Toggle'));
    expect(dialog).toHaveClass('kglab-popover-visible');

    await user.click(screen.getByText('Toggle'));
    expect(dialog).not.toHaveClass('kglab-popover-visible');
  });

  it('closes on Escape key', async () => {
    const user = userEvent.setup();

    render(
      <Popover content={<p>Content</p>}>
        <button type="button">Open</button>
      </Popover>
    );

    await user.click(screen.getByText('Open'));
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveClass('kglab-popover-visible');

    await user.keyboard('{Escape}');
    expect(dialog).not.toHaveClass('kglab-popover-visible');
  });

  it('closes on outside click', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <Popover content={<p>Content</p>}>
          <button type="button">Open</button>
        </Popover>
        <button type="button">Outside</button>
      </div>
    );

    await user.click(screen.getByText('Open'));
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveClass('kglab-popover-visible');

    await user.click(screen.getByText('Outside'));
    expect(dialog).not.toHaveClass('kglab-popover-visible');
  });

  it('stays open on click inside popover content', async () => {
    const user = userEvent.setup();

    render(
      <Popover content={<button type="button">Inside</button>}>
        <button type="button">Open</button>
      </Popover>
    );

    await user.click(screen.getByText('Open'));
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveClass('kglab-popover-visible');

    await user.click(screen.getByText('Inside'));
    expect(dialog).toHaveClass('kglab-popover-visible');
  });

  it('defaults to bottom placement', () => {
    render(
      <Popover content={<p>Content</p>}>
        <span>Trigger</span>
      </Popover>
    );

    expect(screen.getByRole('dialog', { hidden: true })).toHaveClass(
      'kglab-popover-bottom'
    );
  });

  it('applies specified placement', () => {
    const placements = ['top', 'bottom', 'left', 'right'] as const;

    for (const placement of placements) {
      const { unmount } = render(
        <Popover content={<p>Content</p>} placement={placement}>
          <span>Trigger</span>
        </Popover>
      );

      expect(screen.getByRole('dialog', { hidden: true })).toHaveClass(
        `kglab-popover-${placement}`
      );
      unmount();
    }
  });

  it.each([
    {
      label: 'bottom when most space is below',
      rect: { top: 10, bottom: 50, left: 200, right: 300 },
      expected: 'kglab-popover-bottom',
    },
    {
      label: 'top when most space is above',
      rect: { top: 750, bottom: 790, left: 400, right: 600 },
      expected: 'kglab-popover-top',
    },
    {
      label: 'left when most space is to the left',
      rect: { top: 400, bottom: 440, left: 800, right: 900 },
      expected: 'kglab-popover-left',
    },
    {
      label: 'right when most space is to the right',
      rect: { top: 400, bottom: 440, left: 10, right: 110 },
      expected: 'kglab-popover-right',
    },
  ])('resolves auto placement to $label', async ({ rect, expected }) => {
    const user = userEvent.setup();
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      ...rect,
      width: rect.right - rect.left,
      height: rect.bottom - rect.top,
      x: rect.left,
      y: rect.top,
      toJSON: () => ({}),
    });

    stubProperty(window, 'innerHeight', 800);
    stubProperty(window, 'innerWidth', 1024);

    render(
      <Popover content={<p>Auto placed</p>} placement="auto">
        <button type="button">Auto trigger</button>
      </Popover>
    );

    await user.click(screen.getByText('Auto trigger'));

    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveClass(expected);

    vi.restoreAllMocks();
  });

  it('supports controlled mode', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();

    const { rerender } = render(
      <Popover
        content={<p>Content</p>}
        open={false}
        onOpenChange={onOpenChange}
      >
        <button type="button">Open</button>
      </Popover>
    );

    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).not.toHaveClass('kglab-popover-visible');

    await user.click(screen.getByText('Open'));
    expect(onOpenChange).toHaveBeenCalledWith(true);

    rerender(
      <Popover content={<p>Content</p>} open={true} onOpenChange={onOpenChange}>
        <button type="button">Open</button>
      </Popover>
    );

    expect(dialog).toHaveClass('kglab-popover-visible');
  });

  it('opens with Enter key', async () => {
    const user = userEvent.setup();

    render(
      <Popover content={<p>Content</p>}>
        <button type="button">Open</button>
      </Popover>
    );

    await user.tab();
    await user.keyboard('{Enter}');

    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveClass('kglab-popover-visible');
  });

  it('passes through className to the anchor', () => {
    render(
      <Popover content={<p>Content</p>} className="custom">
        <span>Trigger</span>
      </Popover>
    );

    expect(
      screen.getByText('Trigger').closest('.kglab-popover-anchor')
    ).toHaveClass('custom');
  });

  it('renders inside a dir="rtl" container', async () => {
    const user = userEvent.setup();

    render(
      <div dir="rtl">
        <Popover content={<p>RTL content</p>} placement="top">
          <button type="button">Open RTL</button>
        </Popover>
      </div>
    );

    await user.click(screen.getByText('Open RTL'));
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveClass('kglab-popover-visible');
    expect(dialog).toHaveClass('kglab-popover-top');
  });
  it('re-resolves auto placement when the anchor scrolls', async () => {
    // An open popover outlives the frame it opened in. Which side has the
    // room is a fact about the viewport, and scrolling changes it without
    // touching a prop.
    const user = userEvent.setup();
    let top = 40;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          top,
          bottom: top + 32,
          left: 300,
          right: 380,
          width: 80,
          height: 32,
          x: 300,
          y: top,
          toJSON: () => ({}),
        }) satisfies DOMRect
    );
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    stubProperty(window, 'innerHeight', 700);
    stubProperty(window, 'innerWidth', 800);

    render(
      <Popover content={<p>Loadout</p>} placement="auto">
        <button type="button">Scrolling trigger</button>
      </Popover>
    );
    await user.click(screen.getByText('Scrolling trigger'));

    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveClass('kglab-popover-bottom');

    // 28px below the anchor now, and 640 above it.
    top = 640;
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });

    expect(dialog).toHaveClass('kglab-popover-top');

    vi.restoreAllMocks();
  });
  /** `Ctrl+Escape` is the OS's, and the popover is not the one dismissing. */
  it('leaves a modified Escape to the browser', async () => {
    const user = userEvent.setup();

    render(
      <Popover content={<p>Content</p>}>
        <button type="button">Open</button>
      </Popover>
    );

    await user.click(screen.getByText('Open'));
    const dialog = screen.getByRole('dialog', { hidden: true });

    await user.keyboard('{Control>}{Escape}{/Control}');
    expect(dialog).toHaveClass('kglab-popover-visible');
  });
});
