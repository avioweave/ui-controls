import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { enterDismissable } from '../internal/dismiss-stack.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useRemeasure } from '../internal/use-remeasure.ts';
import './tooltip.css';
import type { ControlVariantSubset } from './control-variant.ts';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right' | 'auto';

export type TooltipColorVariant = ControlVariantSubset<
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
>;

/**
 * `'default'` is the original spelling of `'neutral'` and stays supported.
 * @deprecated Pass `'neutral'` instead; both render identically.
 */
export type TooltipDefaultVariant = 'default';

export type TooltipVariant = TooltipColorVariant | TooltipDefaultVariant;

/** Variants that carry no colour class; the tooltip's own base styling shows through. */
const TOOLTIP_UNSTYLED_VARIANTS: readonly TooltipVariant[] = [
  'default',
  'neutral',
];

function resolveAutoPlacement(
  anchor: HTMLElement
): Exclude<TooltipPlacement, 'auto'> {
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

export function Tooltip(props: {
  content: ReactNode;
  placement?: TooltipPlacement;
  variant?: TooltipVariant;
  children: ReactNode;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);
  const [resolved, setResolved] = useState<Exclude<TooltipPlacement, 'auto'>>(
    props.placement === 'auto' ? 'top' : (props.placement ?? 'top')
  );
  const tooltipId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const layerRef = useRef<ReturnType<typeof enterDismissable> | null>(null);
  const placement = props.placement ?? 'top';
  const variant = props.variant ?? 'default';

  const resolve = useCallback(() => {
    if (placement !== 'auto' || !anchorRef.current) {
      setResolved(placement === 'auto' ? 'top' : placement);
      return;
    }
    setResolved(resolveAutoPlacement(anchorRef.current));
  }, [placement]);

  useEffect(() => {
    if (visible) resolve();
  }, [visible, resolve]);

  // A tooltip on a scrolling list is the common case: the anchor moves under
  // a pointer that has not left it, and the side with the room changes.
  useRemeasure(resolve, visible, anchorRef);

  // A tooltip dismisses on Escape like anything else on top of the page, so it
  // takes a place in the order - otherwise its Escape also closes the popover
  // whose button it is describing. It locks nothing and traps nothing.
  useEffect(() => {
    const element = tooltipRef.current;
    if (!visible || element === null) return;

    const layer = enterDismissable(element);
    layerRef.current = layer;
    return () => {
      layer.release();
      layerRef.current = null;
    };
  }, [visible]);

  const handleKeyDown = (event: ReactKeyboardEvent) => {
    if (hasCommandModifier(event)) return;
    if (event.key !== 'Escape' || !visible) return;
    if (layerRef.current?.isTopmost() === false) return;

    setVisible(false);
  };

  return (
    <span
      ref={anchorRef}
      className={joinClassNames('kglab-tooltip-anchor', props.className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onKeyDown={handleKeyDown}
      aria-describedby={tooltipId}
    >
      {props.children}
      {/*
        A hidden tooltip is not marked `inert`, unlike a closed `Popover`
        (#334). `inert` takes a subtree out of the accessibility tree, and the
        anchor's `aria-describedby` points here - the description is read as
        focus arrives, which is the same moment `visible` flips, so the
        attribute would be racing the thing it exists to protect. A tooltip is
        also not allowed interactive content, so there is nothing here for Tab
        to reach; if that ever stops being true it is the caller's bug.
      */}
      <span
        ref={tooltipRef}
        id={tooltipId}
        role="tooltip"
        className={joinClassNames(
          'kglab-tooltip',
          `kglab-tooltip-${resolved}`,
          visible ? 'kglab-tooltip-visible' : undefined,
          TOOLTIP_UNSTYLED_VARIANTS.includes(variant)
            ? undefined
            : `kglab-tooltip-variant-${variant}`
        )}
      >
        {props.content}
      </span>
    </span>
  );
}
