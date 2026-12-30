import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import { enterDismissable } from '../internal/dismiss-stack.ts';
import { useReturnedFocus } from '../internal/use-returned-focus.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useRemeasure } from '../internal/use-remeasure.ts';
import './context-menu.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { isComposingKeyEvent } from '../internal/keyboard-target.ts';

export type ContextMenuItem =
  | {
      type?: 'item';
      id: string;
      label: ReactNode;
      icon?: ReactNode;
      shortcut?: string;
      variant?: 'danger' | 'warning';
      disabled?: boolean;
      onSelect: () => void;
    }
  | { type: 'separator' };

const ContextMenuEntry = memo(function ContextMenuEntry(props: {
  item: Extract<ContextMenuItem, { type?: 'item' }>;
  focused: boolean;
  onSelect: (id: string) => void;
}) {
  const { item, focused, onSelect } = props;
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focused) ref.current?.focus();
  }, [focused]);

  return (
    <button
      ref={ref}
      type="button"
      role="menuitem"
      className={joinClassNames(
        'kglab-context-menu-item',
        item.variant ? `kglab-context-menu-item-${item.variant}` : undefined
      )}
      aria-disabled={item.disabled ?? undefined}
      tabIndex={focused ? 0 : -1}
      onClick={(event) => {
        event.stopPropagation();
        if (!item.disabled) onSelect(item.id);
      }}
      onMouseEnter={(event) => event.currentTarget.focus()}
    >
      {item.icon ? (
        <span className="kglab-context-menu-item-icon" aria-hidden="true">
          {item.icon}
        </span>
      ) : null}
      <span className="kglab-context-menu-item-label">{item.label}</span>
      {item.shortcut ? (
        <span className="kglab-context-menu-item-shortcut">
          {item.shortcut}
        </span>
      ) : null}
    </button>
  );
});

/**
 * Where the pointer sits inside the menu box, as a `transform-origin`.
 *
 * The menu's top-left is placed at the pointer, so the enter animation must
 * grow out of that corner rather than out of the box's centre. When
 * `clampToViewport` has shifted the menu to keep it on screen the pointer is
 * no longer at the corner, and the difference between the requested and the
 * placed position is exactly how far inside the box it landed.
 */
export function pointerOrigin(
  requested: { x: number; y: number },
  placed: { x: number; y: number }
) {
  return `${requested.x - placed.x}px ${requested.y - placed.y}px`;
}

function clampToViewport(x: number, y: number, el: HTMLDivElement) {
  const rect = el.getBoundingClientRect();
  const cx = Math.min(x, window.innerWidth - rect.width - 4);
  const cy = Math.min(y, window.innerHeight - rect.height - 4);
  return { x: Math.max(4, cx), y: Math.max(4, cy) };
}

export function ContextMenu(props: {
  items: readonly ContextMenuItem[];
  open: boolean;
  position: { x: number; y: number };
  onClose: () => void;
  menuLabel?: string;
}) {
  const { items, open, position, onClose } = props;
  const menuRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<ReturnType<typeof enterDismissable> | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [pos, setPos] = useState(position);

  const selectableItems = items.filter(
    (it): it is Extract<ContextMenuItem, { type?: 'item' }> =>
      it.type !== 'separator'
  );

  useEffect(() => {
    if (open) setFocusIndex(0);
  }, [open]);

  // The menu focuses its own first item, so no target is passed - only the
  // return half is missing. Dismissing a menu raised from a toolbar button
  // otherwise left the ring on `<body>`, and the next Tab started from the top
  // of the document rather than from where the player was (#330).
  useReturnedFocus(undefined, open);

  const place = useCallback(() => {
    const menu = menuRef.current;
    if (!open || !menu) return;
    const next = clampToViewport(position.x, position.y, menu);
    setPos((current) =>
      current.x === next.x && current.y === next.y ? current : next
    );
  }, [open, position.x, position.y]);

  useEffect(place, [place]);

  // The clamp is against the window, and the window can shrink while the menu
  // is open. Left alone, a menu opened near the old bottom-right corner ends
  // up entirely off screen with no way to reach an item.
  useRemeasure(place, open, menuRef);

  const handleSelect = useCallback(
    (id: string) => {
      const item = selectableItems.find((it) => it.id === id);
      if (item && !item.disabled) {
        item.onSelect();
        onClose();
      }
    },
    [selectableItems, onClose]
  );

  // A menu takes no scroll lock and no focus ring - only a place in the order,
  // so Escape can tell which layer the user is looking at. A menu opened from
  // inside a dialog is in that dialog's subtree, which is what puts it on top.
  useEffect(() => {
    const element = menuRef.current;
    if (!open || element === null) return;

    const layer = enterDismissable(element);
    layerRef.current = layer;
    return () => {
      layer.release();
      layerRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (menuRef.current?.contains(event.target as Node)) return;
      onClose();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      // Every open menu listens on the document, so without this guard one
      // Escape closes them all and one arrow key moves two focus rings.
      if (layerRef.current?.isTopmost() === false) return;
      // Ctrl+Home is the document's, Alt+Arrow is the browser's history.
      if (hasCommandModifier(event)) return;
      // ...and a candidate window's `Escape` and `Enter` are the IME's.
      if (isComposingKeyEvent(event)) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setFocusIndex((i) => (i + 1) % selectableItems.length);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setFocusIndex(
          (i) => (i - 1 + selectableItems.length) % selectableItems.length
        );
        return;
      }
      if (event.key === 'Home') {
        event.preventDefault();
        setFocusIndex(0);
        return;
      }
      if (event.key === 'End') {
        event.preventDefault();
        setFocusIndex(selectableItems.length - 1);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const focused = selectableItems[focusIndex];
        if (focused) handleSelect(focused.id);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, selectableItems, focusIndex, handleSelect, onClose]);

  if (!open) return null;

  let selectableIndex = 0;

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={props.menuLabel ?? 'Context menu'}
      className="kglab-context-menu"
      style={{
        left: pos.x,
        top: pos.y,
        transformOrigin: pointerOrigin(position, pos),
      }}
    >
      {items.map((item, i) => {
        if (item.type === 'separator') {
          return (
            <div
              key={`sep-${i}`}
              className="kglab-context-menu-separator"
              role="separator"
            />
          );
        }
        const idx = selectableIndex++;
        return (
          <ContextMenuEntry
            key={item.id}
            item={item}
            focused={idx === focusIndex}
            onSelect={handleSelect}
          />
        );
      })}
    </div>
  );
}

export function ContextMenuTrigger(
  props: PropsWithChildren<{
    items: readonly ContextMenuItem[];
    menuLabel?: string;
    disabled?: boolean;
    className?: string;
  }>
) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleContextMenu = useCallback(
    (event: ReactMouseEvent) => {
      if (props.disabled) return;
      event.preventDefault();
      setPosition({ x: event.clientX, y: event.clientY });
      setOpen(true);
    },
    [props.disabled]
  );

  const close = useCallback(() => setOpen(false), []);

  return (
    <span
      className={joinClassNames('kglab-context-menu-trigger', props.className)}
      onContextMenu={handleContextMenu}
    >
      {props.children}
      <ContextMenu
        items={props.items}
        open={open}
        position={position}
        onClose={close}
        {...(props.menuLabel != null ? { menuLabel: props.menuLabel } : {})}
      />
    </span>
  );
}
