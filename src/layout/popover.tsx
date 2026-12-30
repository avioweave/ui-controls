import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from 'react';
import { enterDismissable } from '../internal/dismiss-stack.ts';
import { useReturnedFocus } from '../internal/use-returned-focus.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useRemeasure } from '../internal/use-remeasure.ts';
import './popover.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right' | 'auto';

function resolveAutoPlacement(
  anchor: HTMLElement
): Exclude<PopoverPlacement, 'auto'> {
  const rect = anchor.getBoundingClientRect();
  const spaceTop = rect.top;
  const spaceBottom = window.innerHeight - rect.bottom;
  const spaceLeft = rect.left;
  const spaceRight = window.innerWidth - rect.right;

  const best = Math.max(spaceTop, spaceBottom, spaceLeft, spaceRight);
  if (best === spaceBottom) return 'bottom';
  if (best === spaceLeft) return 'left';
  if (best === spaceRight) return 'right';
  return 'top';
}

export function Popover(props: {
  content: ReactNode;
  placement?: PopoverPlacement;
  children: ReactNode;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  ariaLabel?: string;
}) {
  const isControlled = props.open !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const open = isControlled ? props.open : internalOpen;

  const [resolved, setResolved] = useState<Exclude<PopoverPlacement, 'auto'>>(
    props.placement === 'auto' ? 'bottom' : (props.placement ?? 'bottom')
  );

  const popoverId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<ReturnType<typeof enterDismissable> | null>(null);
  // Whether the ring is inside this popover, as of the last thing that moved
  // it. See the `useReturnedFocus` call below for why this is tracked rather
  // than asked at close.
  const heldFocus = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const placement = props.placement ?? 'bottom';

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      props.onOpenChange?.(next);
    },
    [isControlled, props.onOpenChange]
  );

  const resolve = useCallback(() => {
    if (placement !== 'auto' || !anchorRef.current) {
      setResolved(placement === 'auto' ? 'bottom' : placement);
      return;
    }
    setResolved(resolveAutoPlacement(anchorRef.current));
  }, [placement]);

  useEffect(() => {
    if (open) resolve();
  }, [open, resolve]);

  // Which side has the room is a fact about the viewport, and an open popover
  // outlives the frame it opened in: the page scrolls, the window resizes, and
  // the side that had the room no longer does.
  useRemeasure(resolve, open === true, anchorRef);

  // A popover takes no scroll lock and no focus ring - only a place in the
  // order, so Escape can tell which layer the user is looking at.
  useEffect(() => {
    const element = popoverRef.current;
    if (!open || element === null) return;

    const layer = enterDismissable(element);
    layerRef.current = layer;
    return () => {
      layer.release();
      layerRef.current = null;
    };
  }, [open]);

  // A closed popover stays mounted so it can fade, and `opacity: 0` hides it
  // from eyes only: its controls keep `tabIndex` 0 and Tab lands on something
  // that is not on screen (#334). `inert` on the element says the subtree is
  // out of reach of the keyboard and of assistive technology both, which is
  // what the CSS was already saying to the pointer.
  //
  // That makes closing it a focus event whether or not focus was inside: a
  // browser unwinds focus out of an `inert` subtree to `<body>`, which is
  // nowhere. Save and restore rather than "focus the trigger" - a popover
  // opened from a grid cell should come back to the cell, and the anchor does
  // not know that.
  //
  // Only when it is this layer's ring to hand back. Every other caller of the
  // helper moves focus into itself on open and so holds the ring by
  // construction; a popover takes no focus and traps none, so tabbing out of
  // an open one and leaving it open is ordinary. Restoring unconditionally
  // then pulls a keyboard user off whatever they moved to the moment a parent
  // closes the popover - a hint dismissed by a state change takes focus out
  // of the field being typed in.
  //
  // Tracked while open rather than read in the cleanup. By then `inert` has
  // already unwound focus to `<body>` in a browser, so a
  // `contains(document.activeElement)` read there is false in exactly the case
  // the restore exists for - and it would look correct here only because jsdom
  // implements none of `inert`.
  useEffect(() => {
    const element = popoverRef.current;
    if (!open || element === null) return;

    heldFocus.current = element.contains(document.activeElement);

    const onFocusIn = () => {
      heldFocus.current = true;
    };
    // A `relatedTarget` of `null` is focus going nowhere - the `inert` unwind
    // itself, or a click on a non-focusable area. Neither says the user chose
    // somewhere else to be, and the second is the case #334 asks the restore
    // to rescue, so only a move to a real element outside gives the ring up.
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget;
      if (next === null || !(next instanceof Node)) return;
      if (element.contains(next)) return;
      heldFocus.current = false;
    };

    element.addEventListener('focusin', onFocusIn);
    element.addEventListener('focusout', onFocusOut);
    return () => {
      element.removeEventListener('focusin', onFocusIn);
      element.removeEventListener('focusout', onFocusOut);
    };
  }, [open]);

  useReturnedFocus(undefined, open === true, () => heldFocus.current);

  useEffect(() => {
    if (!open) return;

    const handleClick = (event: MouseEvent) => {
      if (
        anchorRef.current?.contains(event.target as Node) ||
        popoverRef.current?.contains(event.target as Node)
      ) {
        return;
      }
      // Let the mousedown default action choose its focus target first. A
      // blank target blurs to the body; the delayed close can then restore the
      // ring, while a focusable target clears heldFocus and wins naturally.
      // A second blank mousedown before the first timer runs would orphan its
      // id, and cleanup only holds the last one.
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setOpen(false);
      }, 0);
    };

    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [open, setOpen]);

  const handleKeyDown = (event: ReactKeyboardEvent) => {
    if (hasCommandModifier(event)) return;
    if (event.key !== 'Escape' || !open) return;
    // A popover inside this one is inside this one's anchor, so its Escape
    // bubbles here too. Only the layer on top answers.
    if (layerRef.current?.isTopmost() === false) return;

    setOpen(false);
  };

  const handleToggle = (event: ReactMouseEvent) => {
    if (popoverRef.current?.contains(event.target as Node)) {
      return;
    }
    event.preventDefault();
    setOpen(!open);
  };

  return (
    <span
      ref={anchorRef}
      className={joinClassNames('kglab-popover-anchor', props.className)}
      onKeyDown={handleKeyDown}
      onClick={handleToggle}
    >
      {props.children}
      <div
        ref={popoverRef}
        id={popoverId}
        inert={!open}
        role="dialog"
        aria-label={props.ariaLabel ?? 'Popover'}
        aria-modal="false"
        className={joinClassNames(
          'kglab-popover',
          `kglab-popover-${resolved}`,
          open ? 'kglab-popover-visible' : undefined
        )}
      >
        {props.content}
      </div>
    </span>
  );
}
