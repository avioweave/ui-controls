import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToggleGroup } from './toggle-group.tsx';

const ITEMS = [
  { id: 'grid', label: 'Grid' },
  { id: 'list', label: 'List' },
  { id: 'map', label: 'Map' },
];

describe('ToggleGroup', () => {
  it('renders all items', () => {
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={() => undefined}
        ariaLabel="View mode"
      />
    );
    expect(screen.getByText('Grid')).toBeInTheDocument();
    expect(screen.getByText('List')).toBeInTheDocument();
    expect(screen.getByText('Map')).toBeInTheDocument();
  });

  it('marks active item with aria-pressed', () => {
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="list"
        onSelect={() => undefined}
        ariaLabel="View mode"
      />
    );
    expect(screen.getByText('List').closest('button')).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByText('Grid').closest('button')).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('calls onSelect when a button is clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={onSelect}
        ariaLabel="View mode"
      />
    );
    await user.click(screen.getByText('Map'));
    expect(onSelect).toHaveBeenCalledWith('map');
  });

  it('applies the group aria-label', () => {
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={() => undefined}
        ariaLabel="Display mode"
      />
    );
    expect(
      screen.getByRole('group', { name: 'Display mode' })
    ).toBeInTheDocument();
  });

  it('renders icons', () => {
    render(
      <ToggleGroup
        items={[{ id: 'a', label: 'Alpha', icon: '🎯' }]}
        activeId="a"
        onSelect={() => undefined}
        ariaLabel="Test"
      />
    );
    const icon = screen.getByText('🎯');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('disables individual items', () => {
    render(
      <ToggleGroup
        items={[
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B', disabled: true },
        ]}
        activeId="a"
        onSelect={() => undefined}
        ariaLabel="Test"
      />
    );
    expect(screen.getByText('B').closest('button')).toBeDisabled();
  });

  it('navigates with ArrowRight', async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={() => undefined}
        ariaLabel="View mode"
      />
    );
    const first = screen.getByText('Grid').closest('button')!;
    first.focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(
      screen.getByText('List').closest('button')
    );
  });

  it('navigates with ArrowLeft', async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="list"
        onSelect={() => undefined}
        ariaLabel="View mode"
      />
    );
    const active = screen.getByText('List').closest('button')!;
    active.focus();
    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(
      screen.getByText('Grid').closest('button')
    );
  });

  it('wraps focus ArrowRight from last to first', async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="map"
        onSelect={() => undefined}
        ariaLabel="View mode"
      />
    );
    const last = screen.getByText('Map').closest('button')!;
    last.focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(
      screen.getByText('Grid').closest('button')
    );
  });

  it('wraps focus ArrowLeft from first to last', async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={() => undefined}
        ariaLabel="View mode"
      />
    );
    const first = screen.getByText('Grid').closest('button')!;
    first.focus();
    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(
      screen.getByText('Map').closest('button')
    );
  });

  it('navigates with Home and End', async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="list"
        onSelect={() => undefined}
        ariaLabel="View mode"
      />
    );
    const active = screen.getByText('List').closest('button')!;
    active.focus();
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(
      screen.getByText('Grid').closest('button')
    );
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(
      screen.getByText('Map').closest('button')
    );
  });

  it('applies size class for sm', () => {
    const { container } = render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={() => undefined}
        ariaLabel="Test"
        size="sm"
      />
    );
    expect(container.querySelector('.kglab-toggle-group')).toHaveClass(
      'kglab-toggle-group--sm'
    );
  });

  it('applies size class for lg', () => {
    const { container } = render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={() => undefined}
        ariaLabel="Test"
        size="lg"
      />
    );
    expect(container.querySelector('.kglab-toggle-group')).toHaveClass(
      'kglab-toggle-group--lg'
    );
  });

  it('does not apply size class for md (default)', () => {
    const { container } = render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={() => undefined}
        ariaLabel="Test"
      />
    );
    const el = container.querySelector('.kglab-toggle-group')!;
    expect(el).not.toHaveClass('kglab-toggle-group--sm');
    expect(el).not.toHaveClass('kglab-toggle-group--md');
    expect(el).not.toHaveClass('kglab-toggle-group--lg');
  });

  it('applies custom className', () => {
    const { container } = render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={() => undefined}
        ariaLabel="Test"
        className="my-toggle"
      />
    );
    expect(container.querySelector('.kglab-toggle-group')).toHaveClass(
      'my-toggle'
    );
  });

  it('uses roving tabindex', () => {
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="list"
        onSelect={() => undefined}
        ariaLabel="View mode"
      />
    );
    expect(screen.getByText('Grid').closest('button')).toHaveAttribute(
      'tabindex',
      '-1'
    );
    expect(screen.getByText('List').closest('button')).toHaveAttribute(
      'tabindex',
      '0'
    );
    expect(screen.getByText('Map').closest('button')).toHaveAttribute(
      'tabindex',
      '-1'
    );
  });

  it('falls back to first item for roving target when active is disabled', () => {
    render(
      <ToggleGroup
        items={[
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B', disabled: true },
        ]}
        activeId="b"
        onSelect={() => undefined}
        ariaLabel="Test"
      />
    );
    expect(screen.getByText('A').closest('button')).toHaveAttribute(
      'tabindex',
      '0'
    );
  });

  it('skips disabled buttons in keyboard navigation', async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup
        items={[
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B', disabled: true },
          { id: 'c', label: 'C' },
        ]}
        activeId="a"
        onSelect={() => undefined}
        ariaLabel="Test"
      />
    );
    const first = screen.getByText('A').closest('button')!;
    first.focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(
      screen.getByText('C').closest('button')
    );
  });
  it('re-measures the indicator when the group resizes', () => {
    // Same shape as the tab strip: the group's width is not a prop, so a
    // prop-gated measurement leaves the pill under whichever button used to
    // be at that offset.
    let group = 300;
    const mockRect = (left: number, width: number) =>
      ({
        x: left,
        y: 0,
        top: 0,
        left,
        right: left + width,
        bottom: 30,
        width,
        height: 30,
        toJSON: () => ({}),
      }) satisfies DOMRect;

    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: Element) {
        const each = group / 3;
        if (this.classList?.contains('kglab-toggle-group'))
          return mockRect(0, group);
        if (this.textContent === 'Grid') return mockRect(0, each);
        if (this.textContent === 'List') return mockRect(each, each);
        if (this.textContent === 'Map') return mockRect(each * 2, each);
        return mockRect(0, 0);
      }
    );
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 1;
    });

    const { container } = render(
      <ToggleGroup
        items={ITEMS}
        activeId="list"
        ariaLabel="View"
        onSelect={vi.fn()}
      />
    );
    const indicator = container.querySelector<HTMLElement>(
      '.kglab-toggle-group-indicator'
    )!;
    expect(indicator.style.insetInlineStart).toBe('100px');

    group = 900;
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(indicator.style.insetInlineStart).toBe('300px');
    expect(indicator.style.inlineSize).toBe('300px');

    vi.restoreAllMocks();
  });
});

describe('ToggleGroup roving tab stop', () => {
  it('moves the tab stop with focus', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="grid"
        onSelect={onSelect}
        ariaLabel="View"
      />
    );

    await user.tab();
    await user.keyboard('{ArrowRight}{ArrowRight}');

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Map' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Map' }).tabIndex).toBe(0);
    expect(
      screen.getAllByRole('button').filter((b) => b.tabIndex >= 0)
    ).toHaveLength(1);
  });
});

/** The strip mirrors under `dir="rtl"`, and so do its arrows (#336). */
describe('ToggleGroup in a right-to-left document', () => {
  afterEach(() => {
    document.documentElement.dir = 'ltr';
  });

  const renderGroup = () =>
    render(
      <ToggleGroup
        items={ITEMS}
        activeId="list"
        onSelect={vi.fn()}
        ariaLabel="View mode"
      />
    );

  it('moves to the previous item on ArrowRight and the next on ArrowLeft', async () => {
    document.documentElement.dir = 'rtl';
    const user = userEvent.setup();
    renderGroup();
    screen.getByRole('button', { name: 'List' }).focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Grid' })).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'List' })).toHaveFocus();
  });

  it('leaves Home and End alone', async () => {
    document.documentElement.dir = 'rtl';
    const user = userEvent.setup();
    renderGroup();
    screen.getByRole('button', { name: 'List' }).focus();

    await user.keyboard('{Home}');
    expect(screen.getByRole('button', { name: 'Grid' })).toHaveFocus();

    await user.keyboard('{End}');
    expect(screen.getByRole('button', { name: 'Map' })).toHaveFocus();
  });
});
