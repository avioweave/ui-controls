import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InventoryGrid, type InventorySlot } from './inventory-grid.tsx';

const SLOTS: InventorySlot[] = [
  { id: 'sword', icon: '⚔️', label: 'Sword', count: 1 },
  { id: 'potion', icon: '🧪', label: 'Potion', count: 3 },
  { id: 'shield', icon: '🛡️', label: 'Shield' },
  { id: 'locked', icon: '🔒', label: 'Locked', disabled: true },
];

describe('InventoryGrid', () => {
  it('renders a grid with the correct role and label', () => {
    render(<InventoryGrid slots={SLOTS} />);

    const grid = screen.getByRole('grid', { name: 'Inventory' });
    expect(grid).toBeInTheDocument();
  });

  it('renders a gridcell for each slot', () => {
    render(<InventoryGrid slots={SLOTS} />);

    const cells = screen.getAllByRole('gridcell');
    expect(cells).toHaveLength(4);
  });

  it('wraps gridcells in row elements', () => {
    render(<InventoryGrid slots={SLOTS} columns={2} />);

    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(2);
    expect(rows[0]!.querySelectorAll('[role="gridcell"]')).toHaveLength(2);
    expect(rows[1]!.querySelectorAll('[role="gridcell"]')).toHaveLength(2);
  });

  it('displays the count badge when count is positive', () => {
    render(<InventoryGrid slots={SLOTS} />);

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('omits the count badge when count is undefined', () => {
    render(<InventoryGrid slots={[{ id: 'gem', icon: '💎', label: 'Gem' }]} />);

    expect(screen.queryByText('0')).toBeNull();
  });

  it('fires onSelect with the slot id when clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(<InventoryGrid slots={SLOTS} onSelect={onSelect} />);

    await user.click(screen.getByRole('gridcell', { name: 'Potion' }));

    expect(onSelect).toHaveBeenCalledWith('potion');
  });

  it('disables disabled slots', () => {
    render(<InventoryGrid slots={SLOTS} />);

    expect(screen.getByRole('gridcell', { name: 'Locked' })).toBeDisabled();
  });

  it('applies selected styling', () => {
    const selected: InventorySlot[] = [
      { id: 'gem', icon: '💎', label: 'Gem', selected: true },
    ];

    render(<InventoryGrid slots={selected} />);

    const cell = screen.getByRole('gridcell', { name: 'Gem' });
    expect(cell).toHaveClass('kglab-inventory-slot-selected');
    expect(cell).toHaveAttribute('aria-selected', 'true');
  });

  it('accepts a custom aria-label', () => {
    render(<InventoryGrid slots={SLOTS} ariaLabel="Equipment" />);

    expect(screen.getByRole('grid', { name: 'Equipment' })).toBeInTheDocument();
  });

  it('uses the specified column count', () => {
    const { container } = render(<InventoryGrid slots={SLOTS} columns={3} />);

    const grid = container.querySelector('.kglab-inventory-grid')!;
    expect(grid.getAttribute('style')).toContain('repeat(3');
  });

  it('moves focus with arrow keys', () => {
    const slots: InventorySlot[] = [
      { id: 'a', icon: 'A', label: 'A' },
      { id: 'b', icon: 'B', label: 'B' },
      { id: 'c', icon: 'C', label: 'C' },
      { id: 'd', icon: 'D', label: 'D' },
    ];

    render(<InventoryGrid slots={slots} columns={2} />);

    const cells = screen.getAllByRole('gridcell');
    cells[0]!.focus();

    fireEvent.keyDown(cells[0]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cells[1]);

    fireEvent.keyDown(cells[1]!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(cells[3]);

    fireEvent.keyDown(cells[3]!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(cells[2]);

    fireEvent.keyDown(cells[2]!, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(cells[0]);
  });

  it('skips disabled slots in keyboard navigation', () => {
    render(<InventoryGrid slots={SLOTS} />);

    const enabled = screen
      .getAllByRole('gridcell')
      .filter((cell) => !(cell as HTMLButtonElement).disabled);

    enabled[0]!.focus();

    fireEvent.keyDown(enabled[0]!, { key: 'End' });
    expect(document.activeElement).toBe(enabled[enabled.length - 1]);

    fireEvent.keyDown(enabled[enabled.length - 1]!, { key: 'Home' });
    expect(document.activeElement).toBe(enabled[0]);
  });

  it('does not move focus past grid boundaries', () => {
    const slots: InventorySlot[] = [
      { id: 'a', icon: 'A', label: 'A' },
      { id: 'b', icon: 'B', label: 'B' },
    ];

    render(<InventoryGrid slots={slots} columns={2} />);

    const cells = screen.getAllByRole('gridcell');
    cells[0]!.focus();

    fireEvent.keyDown(cells[0]!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(cells[0]);

    fireEvent.keyDown(cells[0]!, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(cells[0]);

    cells[1]!.focus();
    fireEvent.keyDown(cells[1]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cells[1]);

    fireEvent.keyDown(cells[1]!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(cells[1]);
  });

  it('ignores unrecognized keys', () => {
    const slots: InventorySlot[] = [
      { id: 'a', icon: 'A', label: 'A' },
      { id: 'b', icon: 'B', label: 'B' },
    ];

    render(<InventoryGrid slots={slots} columns={2} />);

    const cells = screen.getAllByRole('gridcell');
    cells[0]!.focus();

    fireEvent.keyDown(cells[0]!, { key: 'x' });
    expect(document.activeElement).toBe(cells[0]);
  });

  it('omits count badge when count is zero', () => {
    render(
      <InventoryGrid
        slots={[{ id: 'empty', icon: '?', label: 'Empty', count: 0 }]}
      />
    );

    const cell = screen.getByRole('gridcell', { name: 'Empty' });
    expect(cell.querySelector('.kglab-inventory-slot-count')).toBeNull();
  });

  it('does not set aria-selected when slot is not selected', () => {
    render(<InventoryGrid slots={[{ id: 'gem', icon: '💎', label: 'Gem' }]} />);

    const cell = screen.getByRole('gridcell', { name: 'Gem' });
    expect(cell).not.toHaveAttribute('aria-selected');
  });

  it('passes through className', () => {
    render(<InventoryGrid slots={SLOTS} className="custom-grid" />);

    expect(screen.getByRole('grid')).toHaveClass('custom-grid');
  });
});

describe('InventoryGrid roving tab stop', () => {
  it('is one tab stop, not one per slot', () => {
    render(<InventoryGrid slots={SLOTS} />);

    const stops = screen
      .getAllByRole('gridcell')
      .filter((cell) => cell.tabIndex >= 0);

    expect(stops).toHaveLength(1);
    expect(stops[0]).toHaveAccessibleName('Sword');
  });

  it('moves the tab stop to the slot the arrow keys reached', async () => {
    const user = userEvent.setup();
    render(<InventoryGrid slots={SLOTS} columns={4} />);

    await user.tab();
    await user.keyboard('{ArrowRight}{ArrowRight}');

    expect(screen.getByRole('gridcell', { name: 'Shield' })).toHaveFocus();
    expect(screen.getByRole('gridcell', { name: 'Shield' }).tabIndex).toBe(0);
    expect(screen.getByRole('gridcell', { name: 'Sword' }).tabIndex).toBe(-1);
  });

  it('returns the user to where they were when they tab back in', async () => {
    const user = userEvent.setup();
    render(<InventoryGrid slots={SLOTS} columns={4} />);

    await user.tab();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    await user.tab();
    await user.tab({ shift: true });

    expect(screen.getByRole('gridcell', { name: 'Shield' })).toHaveFocus();
  });

  it('starts on the selected slot when there is one', () => {
    render(
      <InventoryGrid
        slots={SLOTS.map((slot) =>
          slot.id === 'shield' ? { ...slot, selected: true } : slot
        )}
      />
    );

    const stops = screen
      .getAllByRole('gridcell')
      .filter((cell) => cell.tabIndex >= 0);

    expect(stops).toHaveLength(1);
    expect(stops[0]).toHaveAccessibleName('Shield');
  });
  /** `Alt+Arrow` is the browser's history, not a move across the grid. */
  it('leaves a modified arrow press to the browser', () => {
    const slots = [
      { id: 'a', icon: 'A', label: 'A' },
      { id: 'b', icon: 'B', label: 'B' },
    ];

    render(<InventoryGrid slots={slots} columns={2} />);

    const cells = screen.getAllByRole('gridcell');
    cells[0]!.focus();

    const moved = !fireEvent.keyDown(cells[0]!, {
      key: 'ArrowRight',
      altKey: true,
    });

    expect(document.activeElement).toBe(cells[0]);
    expect(moved).toBe(false);
  });
});

/**
 * The bag is a CSS grid: its columns fill from the inline start, so
 * `dir="rtl"` mirrors every row while the rows still stack downwards (#336).
 */
describe('InventoryGrid in a right-to-left document', () => {
  afterEach(() => {
    document.documentElement.dir = 'ltr';
  });

  const GRID: InventorySlot[] = [
    { id: 'a', icon: 'A', label: 'A' },
    { id: 'b', icon: 'B', label: 'B' },
    { id: 'c', icon: 'C', label: 'C' },
    { id: 'd', icon: 'D', label: 'D' },
  ];

  const renderGrid = () => {
    document.documentElement.dir = 'rtl';
    render(<InventoryGrid slots={GRID} columns={2} />);
    return screen.getAllByRole('gridcell');
  };

  it('steps the other way along a row', () => {
    const cells = renderGrid();

    cells[1]!.focus();
    fireEvent.keyDown(cells[1]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cells[0]);

    fireEvent.keyDown(cells[0]!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(cells[1]);
  });

  it('stops at the inline end of the row rather than wrapping', () => {
    const cells = renderGrid();

    cells[0]!.focus();
    fireEvent.keyDown(cells[0]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cells[0]);
  });

  it('still steps down by a row on ArrowDown', () => {
    // The block axis does not mirror, and a grid that flipped both would put
    // the user two rows from where they pressed.
    const cells = renderGrid();

    cells[0]!.focus();
    fireEvent.keyDown(cells[0]!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(cells[2]);
  });
});

/**
 * A grid wide enough and tall enough to tell a row bound from an array bound.
 *
 * Every other keyboard test above is a 2x2 with nothing disabled, or two slots
 * in one row. In both of those the end of a row *is* the end of the flat list
 * and the column stride *is* one row, so the two bugs in #373 are arithmetic
 * that happens to agree. Four columns and three rows is the smallest bag where
 * they disagree, and a locked slot is what makes them disagree.
 */
describe('InventoryGrid walking a bag with locked slots', () => {
  const COLUMNS = 4;
  const ROWS = 3;

  const bag = (...locked: number[]): InventorySlot[] =>
    Array.from({ length: COLUMNS * ROWS }, (_, index) => ({
      id: `s${index}`,
      icon: 'x',
      label: `s${index}`,
      disabled: locked.includes(index),
    }));

  /** Press keys from a starting slot and report the label reached each time. */
  const walk = (slots: InventorySlot[], from: string, keys: string[]) => {
    // Each walk is its own bag, and several run in one `it` so that a claim
    // and its control sit in the same assertion.
    cleanup();
    render(<InventoryGrid slots={slots} columns={COLUMNS} />);
    const at = (label: string) => screen.getByRole('gridcell', { name: label });
    at(from).focus();

    return keys.map((key) => {
      fireEvent.keyDown(document.activeElement!, { key });
      return (document.activeElement as HTMLElement).getAttribute('aria-label');
    });
  };

  it('holds the column on ArrowDown however many slots above it are locked', () => {
    // One locked slot used to be one column of drift, and it did not wash out:
    // `s0 -> s5 -> s9` with `s1` locked, `s0 -> s7` with the rest of the row.
    expect(walk(bag(), 's0', ['ArrowDown', 'ArrowDown'])).toEqual(['s4', 's8']);
    expect(walk(bag(1), 's0', ['ArrowDown', 'ArrowDown'])).toEqual([
      's4',
      's8',
    ]);
    expect(walk(bag(1, 2, 3), 's0', ['ArrowDown'])).toEqual(['s4']);
  });

  it('holds the column on ArrowUp too, and steps over the locked slot', () => {
    // `s9` is row 2 column 1 and `s5` is the square directly above it. Locked,
    // so the press carries on up the same column rather than sliding across
    // it - this used to land on `s4`, one row up and one column left.
    expect(walk(bag(5), 's9', ['ArrowUp'])).toEqual(['s1']);
  });

  it('stops at the end of the row rather than stepping into the next one', () => {
    // `index + 1` is inside the flat list at the end of every row but the
    // last, so a horizontal key produced a vertical move: `s3 -> s4`.
    expect(walk(bag(), 's3', ['ArrowRight'])).toEqual(['s3']);
    expect(walk(bag(), 's4', ['ArrowLeft'])).toEqual(['s4']);
  });

  it('steps over a locked slot within the row', () => {
    expect(walk(bag(1), 's0', ['ArrowRight'])).toEqual(['s2']);
  });

  it('stops when the rest of the row is locked', () => {
    expect(walk(bag(2, 3), 's1', ['ArrowRight'])).toEqual(['s1']);
  });

  it('stops when the rest of the column is locked', () => {
    expect(walk(bag(4, 8), 's0', ['ArrowDown'])).toEqual(['s0']);
  });

  it('keeps Home and End across the whole bag, not the row', () => {
    // Unchanged, and asserted here because these are the two keys that never
    // used the stride - so they are the two the old suite could hold.
    expect(walk(bag(0, 11), 's5', ['End', 'Home'])).toEqual(['s10', 's1']);
  });
});
