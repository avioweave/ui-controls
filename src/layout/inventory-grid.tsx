import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { inlineKeyStep } from '../internal/inline-direction.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useRovingTabStop } from '../internal/use-roving-tab-stop.ts';
import { formatCount } from '../utils/format-number.ts';
import './inventory-grid.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';

export type InventorySlot = {
  id: string;
  icon: ReactNode;
  label: string;
  count?: number;
  selected?: boolean;
  disabled?: boolean;
};

const ROW_STYLE = { display: 'contents' } as const;

/**
 * The grid as it is laid out, row by row, disabled squares included.
 *
 * Read off the `role="row"` wrappers the component already renders rather than
 * derived from `columns`, because those two agree about the shape of the grid
 * and a flat list of *focusable* cells agrees with neither. `columns` is a
 * stride through all the slots; a filtered list has holes wherever a slot is
 * locked, and stepping one stride through it lands one column to the side per
 * hole (#373).
 */
function rowsOf(grid: HTMLElement) {
  return Array.from(grid.querySelectorAll<HTMLElement>('[role="row"]')).map(
    (row) =>
      Array.from(
        row.querySelectorAll<HTMLButtonElement>('.kglab-inventory-slot')
      )
  );
}

/** A square the user can actually land on. */
function isEnabled(cell: HTMLButtonElement | undefined) {
  return cell !== undefined && !cell.disabled;
}

function positionOf(
  rows: HTMLButtonElement[][],
  cell: HTMLButtonElement | null
) {
  if (!cell) return null;
  for (const [row, cells] of rows.entries()) {
    const column = cells.indexOf(cell);
    if (column !== -1) return { row, column };
  }
  return null;
}

/**
 * The next square the user can land on along one row, or `null` at its end.
 *
 * Bounded by the row and not by the grid, which is the whole of the inline
 * half of #373: `index + 1` is in bounds at the end of every row but the last,
 * so a horizontal key used to produce a vertical move.
 *
 * Locked squares are stepped over rather than stopped on, which is the policy
 * `skips disabled slots in keyboard navigation` already states for Home and
 * End - a row of three locked slots is a gap in the bag, not a wall.
 */
function alongRow(row: HTMLButtonElement[], from: number, step: number) {
  if (step === 0) return null;
  for (let at = from + step; at >= 0 && at < row.length; at += step) {
    if (isEnabled(row[at])) return row[at] ?? null;
  }
  return null;
}

/** The same walk down a column, holding the column the press started in. */
function downColumn(
  rows: HTMLButtonElement[][],
  from: { row: number; column: number },
  step: number
) {
  for (let at = from.row + step; at >= 0 && at < rows.length; at += step) {
    const cell = rows[at]?.[from.column];
    if (isEnabled(cell)) return cell ?? null;
  }
  return null;
}

export function InventoryGrid(props: {
  slots: readonly InventorySlot[];
  columns?: number;
  onSelect?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const columns = props.columns ?? 4;
  const gridRef = useRef<HTMLDivElement>(null);
  // Before the user has focused a slot the stop belongs on the selected one,
  // or on the first slot they could reach if nothing is selected.
  const preferredId =
    props.slots.find((slot) => slot.selected && !slot.disabled)?.id ??
    props.slots.find((slot) => !slot.disabled)?.id ??
    null;
  const { rovingId, onItemFocus } = useRovingTabStop(preferredId);
  const gridStyle = useMemo(
    () => ({ gridTemplateColumns: `repeat(${columns}, 1fr)` }),
    [columns]
  );

  const rows = useMemo(() => {
    const result: InventorySlot[][] = [];
    for (let i = 0; i < props.slots.length; i += columns) {
      result.push(props.slots.slice(i, i + columns));
    }
    return result;
  }, [props.slots, columns]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Alt+Arrow is the browser's history and Ctrl+Home is the document's.
    if (hasCommandModifier(event)) return;

    const grid = gridRef.current;
    if (!grid) return;

    // Every cell in place, disabled ones included, because a disabled slot
    // still occupies its square: it is what the arrow steps *over*, and a
    // list it is missing from cannot say which square that was (#373).
    const laidOut = rowsOf(grid);
    const current = document.activeElement as HTMLButtonElement | null;
    const at = positionOf(laidOut, current);
    if (!at) return;

    // The bag is a CSS grid, so its columns fill from the inline start and
    // `dir="rtl"` mirrors every row. The inline arrows follow that; the
    // block ones do not, because rows stack downwards in both (#336).
    const inline = inlineKeyStep(event.key, grid);

    let next: HTMLButtonElement | null;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowLeft':
        next = alongRow(laidOut[at.row] ?? [], at.column, inline);
        break;
      case 'ArrowDown':
        next = downColumn(laidOut, at, 1);
        break;
      case 'ArrowUp':
        next = downColumn(laidOut, at, -1);
        break;
      case 'Home':
      case 'End': {
        const enabled = laidOut.flat().filter(isEnabled);
        next =
          (event.key === 'Home' ? enabled[0] : enabled[enabled.length - 1]) ??
          null;
        break;
      }
      default:
        return;
    }

    event.preventDefault();
    (next ?? current)?.focus();
  }, []);

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label={props.ariaLabel ?? 'Inventory'}
      className={joinClassNames('kglab-inventory-grid', props.className)}
      style={gridStyle}
      onKeyDown={handleKeyDown}
    >
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} role="row" style={ROW_STYLE}>
          {row.map((slot) => (
            <button
              key={slot.id}
              role="gridcell"
              type="button"
              className={joinClassNames(
                'kglab-inventory-slot',
                slot.selected && 'kglab-inventory-slot-selected',
                slot.disabled && 'kglab-inventory-slot-disabled'
              )}
              aria-label={slot.label}
              aria-selected={slot.selected ?? undefined}
              disabled={slot.disabled}
              tabIndex={slot.id === rovingId ? 0 : -1}
              onFocus={() => onItemFocus(slot.id)}
              onClick={() => props.onSelect?.(slot.id)}
            >
              <span className="kglab-inventory-slot-icon" aria-hidden="true">
                {slot.icon}
              </span>
              {slot.count !== undefined && slot.count > 0 ? (
                <span className="kglab-inventory-slot-count">
                  {formatCount(slot.count)}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
