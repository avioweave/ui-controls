import { useState, type FormEvent } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ContextMenu,
  ContextMenuTrigger,
  pointerOrigin,
  type ContextMenuItem,
} from './context-menu.tsx';
import { stubProperty } from '../../testing/stub-property.ts';

function makeItems(overrides?: Partial<ContextMenuItem>[]): ContextMenuItem[] {
  return [
    { id: 'edit', label: 'Edit', onSelect: vi.fn(), ...overrides?.[0] },
    { id: 'copy', label: 'Copy', onSelect: vi.fn(), ...overrides?.[1] },
    {
      id: 'delete',
      label: 'Delete',
      variant: 'danger' as const,
      onSelect: vi.fn(),
      ...overrides?.[2],
    },
  ];
}

describe('ContextMenu', () => {
  it('renders nothing when closed', () => {
    render(
      <ContextMenu
        items={makeItems()}
        open={false}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('renders menu items when open', () => {
    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Copy')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('calls onSelect when clicking an item', async () => {
    const user = userEvent.setup();
    const items = makeItems();

    render(
      <ContextMenu
        items={items}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    await user.click(screen.getByText('Edit'));
    expect(
      (items[0] as Extract<ContextMenuItem, { type?: 'item' }>).onSelect
    ).toHaveBeenCalled();
  });

  it('does not call onSelect for disabled items', async () => {
    const user = userEvent.setup();
    const items = makeItems([{}, { disabled: true }, {}]);

    render(
      <ContextMenu
        items={items}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    await user.click(screen.getByText('Copy'));
    expect(
      (items[1] as Extract<ContextMenuItem, { type?: 'item' }>).onSelect
    ).not.toHaveBeenCalled();
  });

  it('closes on Escape key', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={onClose}
      />
    );

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('closes on outside click', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <div>
        <ContextMenu
          items={makeItems()}
          open={true}
          position={{ x: 100, y: 100 }}
          onClose={onClose}
        />
        <button type="button">Outside</button>
      </div>
    );

    await user.click(screen.getByText('Outside'));
    expect(onClose).toHaveBeenCalled();
  });

  it('navigates with arrow keys', async () => {
    const user = userEvent.setup();
    const items = makeItems();

    render(
      <ContextMenu
        items={items}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    const menuitems = screen.getAllByRole('menuitem');
    expect(menuitems[0]).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(menuitems[1]).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(menuitems[2]).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(menuitems[0]).toHaveFocus();
  });

  it('navigates with ArrowUp wrapping', async () => {
    const user = userEvent.setup();

    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    const menuitems = screen.getAllByRole('menuitem');
    await user.keyboard('{ArrowUp}');
    expect(menuitems[2]).toHaveFocus();
  });

  it('jumps with Home and End keys', async () => {
    const user = userEvent.setup();

    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    const menuitems = screen.getAllByRole('menuitem');
    await user.keyboard('{End}');
    expect(menuitems[2]).toHaveFocus();

    await user.keyboard('{Home}');
    expect(menuitems[0]).toHaveFocus();
  });

  it('selects with Enter key', async () => {
    const user = userEvent.setup();
    const items = makeItems();
    const onClose = vi.fn();

    render(
      <ContextMenu
        items={items}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={onClose}
      />
    );

    await user.keyboard('{Enter}');
    expect(
      (items[0] as Extract<ContextMenuItem, { type?: 'item' }>).onSelect
    ).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('renders separators', () => {
    const items: ContextMenuItem[] = [
      { id: 'a', label: 'A', onSelect: vi.fn() },
      { type: 'separator' },
      { id: 'b', label: 'B', onSelect: vi.fn() },
    ];

    render(
      <ContextMenu
        items={items}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(2);
  });

  it('renders icons and shortcuts', () => {
    const items: ContextMenuItem[] = [
      {
        id: 'a',
        label: 'Cut',
        icon: '✂',
        shortcut: 'Ctrl+X',
        onSelect: vi.fn(),
      },
    ];

    render(
      <ContextMenu
        items={items}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('✂')).toBeInTheDocument();
    expect(screen.getByText('Ctrl+X')).toBeInTheDocument();
  });

  it('applies danger variant class', () => {
    const items: ContextMenuItem[] = [
      { id: 'del', label: 'Delete', variant: 'danger', onSelect: vi.fn() },
    ];

    render(
      <ContextMenu
        items={items}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole('menuitem')).toHaveClass(
      'kglab-context-menu-item-danger'
    );
  });

  it('applies warning variant class', () => {
    const items: ContextMenuItem[] = [
      { id: 'warn', label: 'Overwrite', variant: 'warning', onSelect: vi.fn() },
    ];

    render(
      <ContextMenu
        items={items}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole('menuitem')).toHaveClass(
      'kglab-context-menu-item-warning'
    );
  });

  it('marks disabled items with aria-disabled', () => {
    const items: ContextMenuItem[] = [
      { id: 'a', label: 'Disabled', disabled: true, onSelect: vi.fn() },
    ];

    render(
      <ContextMenu
        items={items}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole('menuitem')).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('uses custom menu label', () => {
    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={vi.fn()}
        menuLabel="Inventory actions"
      />
    );

    expect(screen.getByRole('menu')).toHaveAttribute(
      'aria-label',
      'Inventory actions'
    );
  });

  it('clamps position to viewport', () => {
    stubProperty(window, 'innerWidth', 200);
    stubProperty(window, 'innerHeight', 200);

    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      width: 160,
      height: 120,
      top: 0,
      right: 160,
      bottom: 120,
      left: 0,
      toJSON: () => ({}),
    });

    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 300, y: 300 }}
        onClose={vi.fn()}
      />
    );

    const menu = screen.getByRole('menu');
    expect(parseInt(menu.style.left)).toBeLessThanOrEqual(200);
    expect(parseInt(menu.style.top)).toBeLessThanOrEqual(200);

    vi.restoreAllMocks();
  });

  it('grows out of the pointer, not out of its own centre', () => {
    // The menu's top-left is placed at the pointer, so the default
    // `transform-origin: 50% 50%` starts the enter animation with the corner
    // inset from the cursor and slides it back out. Unclamped, the pointer is
    // the corner and the origin is 0 0.
    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 120, y: 80 }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole('menu').style.transformOrigin).toBe('0px 0px');
  });

  it('keeps the origin on the pointer after the viewport clamp moves it', () => {
    stubProperty(window, 'innerWidth', 200);
    stubProperty(window, 'innerHeight', 200);

    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      width: 160,
      height: 120,
      top: 0,
      right: 160,
      bottom: 120,
      left: 0,
      toJSON: () => ({}),
    });

    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 300, y: 300 }}
        onClose={vi.fn()}
      />
    );

    // Clamped to (200 - 160 - 4, 200 - 120 - 4) = (36, 76), so the pointer at
    // (300, 300) is well outside the box and the origin says so. A corner
    // keyword would have been wrong here in a way `top left` cannot express.
    const menu = screen.getByRole('menu');

    expect(menu.style.left).toBe('36px');
    expect(menu.style.top).toBe('76px');
    expect(menu.style.transformOrigin).toBe('264px 224px');

    vi.restoreAllMocks();
  });

  it('pointerOrigin is the offset of the pointer inside the placed box', () => {
    expect(pointerOrigin({ x: 10, y: 20 }, { x: 10, y: 20 })).toBe('0px 0px');
    expect(pointerOrigin({ x: 50, y: 60 }, { x: 30, y: 20 })).toBe('20px 40px');
    // The clamp can also push the menu past the pointer, at the near edges:
    // `Math.max(4, ...)` moves it right of a pointer at x = 1.
    expect(pointerOrigin({ x: 1, y: 1 }, { x: 4, y: 4 })).toBe('-3px -3px');
  });

  it('re-clamps when the window shrinks under an open menu', () => {
    // The clamp is against the window and the window can change while the
    // menu is open. Left alone, a menu opened near the old bottom-right
    // corner ends up entirely off screen with no way to reach an item.
    stubProperty(window, 'innerWidth', 1200);
    stubProperty(window, 'innerHeight', 800);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      width: 160,
      height: 200,
      top: 0,
      right: 160,
      bottom: 200,
      left: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 1;
    });

    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 1000, y: 560 }}
        onClose={vi.fn()}
      />
    );

    const menu = screen.getByRole('menu');
    expect(menu.style.left).toBe('1000px');
    expect(menu.style.top).toBe('560px');

    stubProperty(window, 'innerWidth', 700);
    stubProperty(window, 'innerHeight', 500);
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    // (700 - 160 - 4, 500 - 200 - 4).
    expect(menu.style.left).toBe('536px');
    expect(menu.style.top).toBe('296px');

    vi.restoreAllMocks();
  });

  it('does not close on the Escape that dismisses an IME candidate', () => {
    const onClose = vi.fn();

    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={onClose}
      />
    );

    act(() => {
      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          isComposing: true,
          bubbles: true,
        })
      );
    });

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });
});

describe('ContextMenuTrigger', () => {
  it('opens on right-click', async () => {
    const user = userEvent.setup();
    const items = makeItems();

    render(
      <ContextMenuTrigger items={items}>
        <span>Right-click me</span>
      </ContextMenuTrigger>
    );

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await user.pointer({
      target: screen.getByText('Right-click me'),
      keys: '[MouseRight]',
    });

    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('does not open when disabled', async () => {
    const user = userEvent.setup();

    render(
      <ContextMenuTrigger items={makeItems()} disabled>
        <span>Disabled</span>
      </ContextMenuTrigger>
    );

    await user.pointer({
      target: screen.getByText('Disabled'),
      keys: '[MouseRight]',
    });

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('passes className to the trigger wrapper', () => {
    render(
      <ContextMenuTrigger items={makeItems()} className="my-trigger">
        <span>Target</span>
      </ContextMenuTrigger>
    );

    expect(
      screen.getByText('Target').closest('.kglab-context-menu-trigger')
    ).toHaveClass('my-trigger');
  });
  /** `Ctrl+Home` is the document's and `Alt+Arrow` is the browser's history. */
  it('leaves a modified press to the browser', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <ContextMenu
        items={makeItems()}
        open={true}
        position={{ x: 100, y: 100 }}
        onClose={onClose}
      />
    );

    await user.keyboard('{Control>}{Escape}{/Control}');
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');

    expect(onClose).not.toHaveBeenCalled();
  });
  /** #330: the menu took the ring and left it on `<body>`. */
  it('gives focus back to whatever opened it', async () => {
    const user = userEvent.setup();

    function Host() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            open
          </button>
          <ContextMenu
            items={makeItems()}
            open={open}
            position={{ x: 100, y: 100 }}
            onClose={() => setOpen(false)}
          />
        </>
      );
    }

    render(<Host />);
    const opener = screen.getByText('open');
    opener.focus();
    await user.click(opener);

    // The menu focuses its own first item, so the ring is gone before any
    // effect of the menu's own runs - which is why the save is in render.
    expect(document.activeElement).not.toBe(opener);

    await user.keyboard('{Escape}');

    expect(document.activeElement).toBe(opener);
  });
  it('does not submit a host form when an item is picked', async () => {
    const user = userEvent.setup();
    const items = makeItems();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());

    render(
      <form onSubmit={onSubmit}>
        <ContextMenu
          items={items}
          open={true}
          position={{ x: 100, y: 100 }}
          onClose={vi.fn()}
        />
      </form>
    );

    await user.click(screen.getByText('Edit'));

    expect(
      (items[0] as Extract<ContextMenuItem, { type?: 'item' }>).onSelect
    ).toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
