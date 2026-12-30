import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TabBar } from './tab-bar.tsx';

const ITEMS = [
  { id: 'stats', label: 'Stats' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'quests', label: 'Quests' },
];

describe('TabBar', () => {
  it('renders all tabs', () => {
    render(<TabBar items={ITEMS} activeId="stats" onSelect={vi.fn()} />);

    expect(screen.getAllByRole('tab')).toHaveLength(3);
  });

  it('marks the active tab as selected', () => {
    render(<TabBar items={ITEMS} activeId="inventory" onSelect={vi.fn()} />);

    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByRole('tab', { name: 'Stats' })).toHaveAttribute(
      'aria-selected',
      'false'
    );
  });

  it('calls onSelect when a tab is clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(<TabBar items={ITEMS} activeId="stats" onSelect={onSelect} />);

    await user.click(screen.getByRole('tab', { name: 'Quests' }));
    expect(onSelect).toHaveBeenCalledWith('quests');
  });

  it('renders icon as decorative', () => {
    render(
      <TabBar
        items={[{ id: 'a', label: 'Skills', icon: '⚡' }]}
        activeId="a"
        onSelect={vi.fn()}
      />
    );

    const icon = screen.getByText('⚡');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders badge content', () => {
    render(
      <TabBar
        items={[{ id: 'a', label: 'Mail', badge: '3' }]}
        activeId="a"
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByText('3')).toHaveClass('kglab-tab-bar-badge');
  });

  it('disables tabs', () => {
    render(
      <TabBar
        items={[{ id: 'a', label: 'Locked', disabled: true }]}
        activeId="a"
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByRole('tab', { name: 'Locked' })).toBeDisabled();
  });

  it('does not call onSelect for disabled tabs', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <TabBar
        items={[
          { id: 'a', label: 'Open' },
          { id: 'b', label: 'Locked', disabled: true },
        ]}
        activeId="a"
        onSelect={onSelect}
      />
    );

    await user.click(screen.getByRole('tab', { name: 'Locked' }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('has tablist role', () => {
    render(<TabBar items={ITEMS} activeId="stats" onSelect={vi.fn()} />);

    expect(screen.getByRole('tablist')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(
      <TabBar
        items={ITEMS}
        activeId="stats"
        onSelect={vi.fn()}
        className="custom"
      />
    );

    expect(screen.getByRole('tablist')).toHaveClass('kglab-tab-bar', 'custom');
  });

  it('moves focus with ArrowRight and wraps around', async () => {
    const user = userEvent.setup();

    render(<TabBar items={ITEMS} activeId="stats" onSelect={vi.fn()} />);

    screen.getByRole('tab', { name: 'Stats' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Quests' })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Stats' })).toHaveFocus();
  });

  it('moves focus with ArrowLeft and wraps around', async () => {
    const user = userEvent.setup();

    render(<TabBar items={ITEMS} activeId="stats" onSelect={vi.fn()} />);

    screen.getByRole('tab', { name: 'Stats' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Quests' })).toHaveFocus();
  });

  it('moves focus to first tab on Home and last on End', async () => {
    const user = userEvent.setup();

    render(<TabBar items={ITEMS} activeId="inventory" onSelect={vi.fn()} />);

    screen.getByRole('tab', { name: 'Inventory' }).focus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Quests' })).toHaveFocus();

    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Stats' })).toHaveFocus();
  });

  it('skips disabled tabs during keyboard navigation', async () => {
    const user = userEvent.setup();
    const items = [
      { id: 'a', label: 'First' },
      { id: 'b', label: 'Locked', disabled: true },
      { id: 'c', label: 'Third' },
    ];

    render(<TabBar items={items} activeId="a" onSelect={vi.fn()} />);

    screen.getByRole('tab', { name: 'First' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Third' })).toHaveFocus();
  });

  it('sets tabIndex so only the active tab is in the tab order', () => {
    render(<TabBar items={ITEMS} activeId="inventory" onSelect={vi.fn()} />);

    expect(screen.getByRole('tab', { name: 'Stats' })).toHaveAttribute(
      'tabindex',
      '-1'
    );
    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveAttribute(
      'tabindex',
      '0'
    );
    expect(screen.getByRole('tab', { name: 'Quests' })).toHaveAttribute(
      'tabindex',
      '-1'
    );
  });

  it('renders a sliding indicator element', () => {
    const { container } = render(
      <TabBar items={ITEMS} activeId="stats" onSelect={vi.fn()} />
    );

    const indicator = container.querySelector('.kglab-tab-bar-indicator');
    expect(indicator).toBeInTheDocument();
    expect(indicator).toHaveAttribute('aria-hidden', 'true');
  });

  it('does not render indicator when activeId matches no tab', () => {
    const { container } = render(
      <TabBar items={ITEMS} activeId="nonexistent" onSelect={vi.fn()} />
    );

    expect(
      container.querySelector('.kglab-tab-bar-indicator')
    ).not.toBeInTheDocument();
  });

  it('updates indicator position when activeId changes', () => {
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
        if (this.classList?.contains('kglab-tab-bar')) return mockRect(0, 300);
        if (this.textContent === 'Stats') return mockRect(0, 80);
        if (this.textContent === 'Inventory') return mockRect(80, 100);
        if (this.textContent === 'Quests') return mockRect(180, 80);
        return mockRect(0, 0);
      }
    );

    const { container, rerender } = render(
      <TabBar items={ITEMS} activeId="stats" onSelect={vi.fn()} />
    );

    const indicator = container.querySelector<HTMLElement>(
      '.kglab-tab-bar-indicator'
    )!;
    expect(indicator.style.inlineSize).toBe('80px');

    rerender(<TabBar items={ITEMS} activeId="inventory" onSelect={vi.fn()} />);

    expect(indicator.style.insetInlineStart).toBe('80px');
    expect(indicator.style.inlineSize).toBe('100px');

    vi.restoreAllMocks();
  });
  it('re-measures the indicator when the strip resizes', () => {
    // The strip's width is not a prop. Left to a prop-gated measurement the
    // underline stays where the old layout put it, which at triple the width
    // is two whole tabs to the left of the one it belongs to.
    let strip = 300;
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
        const each = strip / 3;
        if (this.classList?.contains('kglab-tab-bar'))
          return mockRect(0, strip);
        if (this.textContent === 'Stats') return mockRect(0, each);
        if (this.textContent === 'Inventory') return mockRect(each, each);
        if (this.textContent === 'Quests') return mockRect(each * 2, each);
        return mockRect(0, 0);
      }
    );
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 1;
    });

    const { container } = render(
      <TabBar items={ITEMS} activeId="inventory" onSelect={vi.fn()} />
    );
    const indicator = container.querySelector<HTMLElement>(
      '.kglab-tab-bar-indicator'
    )!;
    expect(indicator.style.insetInlineStart).toBe('100px');
    expect(indicator.style.inlineSize).toBe('100px');

    strip = 900;
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(indicator.style.insetInlineStart).toBe('300px');
    expect(indicator.style.inlineSize).toBe('300px');

    vi.restoreAllMocks();
  });
});

describe('TabBar roving tab stop', () => {
  it('moves the tab stop with focus even though arrowing does not select', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TabBar items={ITEMS} activeId="stats" onSelect={onSelect} />);

    await user.tab();
    await user.keyboard('{ArrowRight}{ArrowRight}');

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('tab', { name: 'Quests' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Quests' }).tabIndex).toBe(0);
    expect(screen.getByRole('tab', { name: 'Stats' }).tabIndex).toBe(-1);
  });

  it('is still a single tab stop after arrowing', async () => {
    const user = userEvent.setup();
    render(<TabBar items={ITEMS} activeId="stats" onSelect={vi.fn()} />);

    await user.tab();
    await user.keyboard('{ArrowRight}');

    expect(
      screen.getAllByRole('tab').filter((tab) => tab.tabIndex >= 0)
    ).toHaveLength(1);
  });

  it('gives the stop back to the selection when the owner changes it', async () => {
    const user = userEvent.setup();
    const view = render(
      <TabBar items={ITEMS} activeId="stats" onSelect={vi.fn()} />
    );

    await user.tab();
    await user.keyboard('{ArrowRight}');
    view.rerender(
      <TabBar items={ITEMS} activeId="quests" onSelect={vi.fn()} />
    );

    expect(screen.getByRole('tab', { name: 'Quests' }).tabIndex).toBe(0);
    expect(screen.getByRole('tab', { name: 'Inventory' }).tabIndex).toBe(-1);
  });
});

/**
 * `dir="rtl"` mirrors the strip, so the tab after this one is drawn to its
 * left. The arrow names a place in the reading order (#336).
 */
describe('TabBar in a right-to-left document', () => {
  afterEach(() => {
    document.documentElement.dir = 'ltr';
  });

  it('moves to the previous tab on ArrowRight and the next on ArrowLeft', async () => {
    document.documentElement.dir = 'rtl';
    const user = userEvent.setup();
    render(<TabBar items={ITEMS} activeId="inventory" onSelect={vi.fn()} />);
    screen.getByRole('tab', { name: 'Inventory' }).focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Stats' })).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Inventory' })).toHaveFocus();
  });

  it('wraps the other way round', async () => {
    document.documentElement.dir = 'rtl';
    const user = userEvent.setup();
    render(<TabBar items={ITEMS} activeId="stats" onSelect={vi.fn()} />);
    screen.getByRole('tab', { name: 'Stats' }).focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Quests' })).toHaveFocus();
  });

  it('leaves Home and End alone', async () => {
    // They mean first and last in the list, which does not depend on which
    // end of the strip is drawn first.
    document.documentElement.dir = 'rtl';
    const user = userEvent.setup();
    render(<TabBar items={ITEMS} activeId="inventory" onSelect={vi.fn()} />);
    screen.getByRole('tab', { name: 'Inventory' }).focus();

    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Stats' })).toHaveFocus();

    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Quests' })).toHaveFocus();
  });

  it('follows a dir island rather than the document', async () => {
    // An LTR strip inside an RTL page keeps LTR arrows: the direction that
    // matters is the one the user is looking at.
    document.documentElement.dir = 'rtl';
    const user = userEvent.setup();
    render(
      <div dir="ltr">
        <TabBar items={ITEMS} activeId="inventory" onSelect={vi.fn()} />
      </div>
    );
    screen.getByRole('tab', { name: 'Inventory' }).focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Quests' })).toHaveFocus();
  });
});
