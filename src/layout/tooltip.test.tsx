import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tooltip } from './tooltip.tsx';
import { stubProperty } from '../../testing/stub-property.ts';

describe('Tooltip', () => {
  it('renders with role tooltip and links via aria-describedby', () => {
    render(
      <Tooltip content="Extra info">
        <button type="button">Hover me</button>
      </Tooltip>
    );

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Extra info');

    const anchor = screen
      .getByText('Hover me')
      .closest('.kglab-tooltip-anchor');
    expect(anchor).toHaveAttribute('aria-describedby', tooltip.id);
  });

  it('shows the tooltip on mouse enter and hides on mouse leave', async () => {
    const user = userEvent.setup();

    render(
      <Tooltip content="Details">
        <span>Target</span>
      </Tooltip>
    );

    const anchor = screen.getByText('Target').closest('.kglab-tooltip-anchor')!;
    const tooltip = screen.getByRole('tooltip');

    expect(tooltip).not.toHaveClass('kglab-tooltip-visible');

    await user.hover(anchor);
    expect(tooltip).toHaveClass('kglab-tooltip-visible');

    await user.unhover(anchor);
    expect(tooltip).not.toHaveClass('kglab-tooltip-visible');
  });

  it('shows on focus and hides on blur', async () => {
    const user = userEvent.setup();

    render(
      <Tooltip content="Keyboard info">
        <button type="button">Focus me</button>
      </Tooltip>
    );

    const tooltip = screen.getByRole('tooltip');

    await user.tab();
    expect(tooltip).toHaveClass('kglab-tooltip-visible');

    await user.tab();
    expect(tooltip).not.toHaveClass('kglab-tooltip-visible');
  });

  it('defaults to top placement', () => {
    render(
      <Tooltip content="Top tip">
        <span>Item</span>
      </Tooltip>
    );

    expect(screen.getByRole('tooltip')).toHaveClass('kglab-tooltip-top');
  });

  it('applies bottom placement', () => {
    render(
      <Tooltip content="Bottom tip" placement="bottom">
        <span>Item</span>
      </Tooltip>
    );

    expect(screen.getByRole('tooltip')).toHaveClass('kglab-tooltip-bottom');
  });

  it('applies left placement', () => {
    render(
      <Tooltip content="Left tip" placement="left">
        <span>Item</span>
      </Tooltip>
    );

    expect(screen.getByRole('tooltip')).toHaveClass('kglab-tooltip-left');
  });

  it('applies right placement', () => {
    render(
      <Tooltip content="Right tip" placement="right">
        <span>Item</span>
      </Tooltip>
    );

    expect(screen.getByRole('tooltip')).toHaveClass('kglab-tooltip-right');
  });

  it.each([
    {
      label: 'bottom when most space is below',
      rect: { top: 10, bottom: 50, left: 200, right: 300 },
      expected: 'kglab-tooltip-bottom',
    },
    {
      label: 'top when most space is above',
      rect: { top: 750, bottom: 790, left: 400, right: 600 },
      expected: 'kglab-tooltip-top',
    },
    {
      label: 'left when most space is to the left',
      rect: { top: 400, bottom: 440, left: 800, right: 900 },
      expected: 'kglab-tooltip-left',
    },
    {
      label: 'right when most space is to the right',
      rect: { top: 400, bottom: 440, left: 10, right: 110 },
      expected: 'kglab-tooltip-right',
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
      <Tooltip content="Auto tip" placement="auto">
        <button type="button">Auto</button>
      </Tooltip>
    );

    const anchor = screen.getByText('Auto').closest('.kglab-tooltip-anchor')!;
    await user.hover(anchor);

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveClass(expected);

    vi.restoreAllMocks();
  });

  it('dismisses on Escape key', async () => {
    const user = userEvent.setup();

    render(
      <Tooltip content="Esc test">
        <button type="button">Focus me</button>
      </Tooltip>
    );

    const tooltip = screen.getByRole('tooltip');

    await user.tab();
    expect(tooltip).toHaveClass('kglab-tooltip-visible');

    await user.keyboard('{Escape}');
    expect(tooltip).not.toHaveClass('kglab-tooltip-visible');
  });

  it('passes through className to the anchor', () => {
    render(
      <Tooltip content="Tip" className="custom">
        <span>Item</span>
      </Tooltip>
    );

    expect(
      screen.getByText('Item').closest('.kglab-tooltip-anchor')
    ).toHaveClass('custom');
  });

  it('applies variant class', () => {
    render(
      <Tooltip content="Warning tip" variant="warning">
        <span>Item</span>
      </Tooltip>
    );

    expect(screen.getByRole('tooltip')).toHaveClass(
      'kglab-tooltip-variant-warning'
    );
  });

  it('does not apply variant class for default', () => {
    render(
      <Tooltip content="Default tip" variant="default">
        <span>Item</span>
      </Tooltip>
    );

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.className).not.toContain('kglab-tooltip-variant');
  });

  it('applies all variant types', () => {
    const variants = [
      'primary',
      'secondary',
      'success',
      'warning',
      'danger',
      'info',
    ] as const;

    for (const variant of variants) {
      const { unmount } = render(
        <Tooltip content={`${variant} tip`} variant={variant}>
          <span>Item</span>
        </Tooltip>
      );

      expect(screen.getByRole('tooltip')).toHaveClass(
        `kglab-tooltip-variant-${variant}`
      );
      unmount();
    }
  });

  it('renders inside a dir="rtl" container', async () => {
    const user = userEvent.setup();

    render(
      <div dir="rtl">
        <Tooltip content="RTL tooltip" placement="top">
          <button type="button">RTL Target</button>
        </Tooltip>
      </div>
    );

    const anchor = screen
      .getByText('RTL Target')
      .closest('.kglab-tooltip-anchor')!;
    await user.hover(anchor);

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveClass('kglab-tooltip-visible');
    expect(tooltip).toHaveClass('kglab-tooltip-top');
  });
  it('re-resolves auto placement when the anchor moves', async () => {
    // A tooltip on a scrolling list is the common case: the anchor moves
    // under a pointer that never left it.
    const user = userEvent.setup();
    let top = 400;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          top,
          bottom: top + 20,
          left: 300,
          right: 380,
          width: 80,
          height: 20,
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
      <Tooltip content="Hold to sprint" placement="auto">
        <button type="button">Scrolling anchor</button>
      </Tooltip>
    );
    await user.hover(screen.getByText('Scrolling anchor'));

    const tip = screen.getByRole('tooltip', { hidden: true });
    expect(tip).toHaveClass('kglab-tooltip-right');

    // 20px above the anchor now, and 660 below it.
    top = 20;
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(tip).toHaveClass('kglab-tooltip-bottom');

    vi.restoreAllMocks();
  });
  /** `Ctrl+Escape` is the OS's, and the tooltip is not the one dismissing. */
  it('leaves a modified Escape to the browser', async () => {
    const user = userEvent.setup();

    render(
      <Tooltip content="Esc test">
        <button type="button">Focus me</button>
      </Tooltip>
    );

    const tooltip = screen.getByRole('tooltip');

    await user.tab();
    expect(tooltip).toHaveClass('kglab-tooltip-visible');

    await user.keyboard('{Control>}{Escape}{/Control}');
    expect(tooltip).toHaveClass('kglab-tooltip-visible');
  });
});
