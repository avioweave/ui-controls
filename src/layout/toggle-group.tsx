import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  inlineKeyStep,
  isInlineReversed,
} from '../internal/inline-direction.ts';
import { inlineStartOffset } from '../internal/inline-start-offset.ts';
import { useRovingTabStop } from '../internal/use-roving-tab-stop.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useRemeasure } from '../internal/use-remeasure.ts';
import './toggle-group.css';

export type ToggleGroupItem = {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
};

export type ToggleGroupSize = 'sm' | 'md' | 'lg';

export function ToggleGroup(props: {
  items: ToggleGroupItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel: string;
  size?: ToggleGroupSize;
  className?: string;
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
  } | null>(null);
  const hasAnimated = useRef(false);

  const updateIndicator = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    const active = group.querySelector<HTMLButtonElement>(
      '[aria-pressed="true"]'
    );
    if (!active) {
      setIndicator(null);
      return;
    }
    const groupRect = group.getBoundingClientRect();
    const btnRect = active.getBoundingClientRect();
    const left = inlineStartOffset(
      groupRect,
      btnRect,
      group.scrollLeft,
      isInlineReversed(group)
    );
    const width = btnRect.width;
    setIndicator((current) =>
      current?.left === left && current.width === width
        ? current
        : { left, width }
    );
  }, []);

  useLayoutEffect(() => {
    updateIndicator();
    hasAnimated.current = true;
  }, [props.activeId, props.items, updateIndicator]);

  // Same reason as the tab strip: the group's width is not a prop.
  useRemeasure(updateIndicator, true, groupRef);

  // Same as the tab strip: a flex row mirrors under `dir="rtl"`, so the
  // inline arrows follow the reading order rather than the screen (#336).
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const { key } = event;
    if (
      key !== 'ArrowLeft' &&
      key !== 'ArrowRight' &&
      key !== 'Home' &&
      key !== 'End'
    )
      return;

    event.preventDefault();
    const buttons = groupRef.current?.querySelectorAll<HTMLButtonElement>(
      'button:not(:disabled)'
    );
    if (!buttons || buttons.length === 0) return;

    const focused = document.activeElement as HTMLElement;
    const currentIndex = Array.from(buttons).indexOf(
      focused as HTMLButtonElement
    );
    let next: number;

    if (key === 'Home') {
      next = 0;
    } else if (key === 'End') {
      next = buttons.length - 1;
    } else if (inlineKeyStep(key, groupRef.current) === 1) {
      next = currentIndex < buttons.length - 1 ? currentIndex + 1 : 0;
    } else {
      next = currentIndex > 0 ? currentIndex - 1 : buttons.length - 1;
    }

    buttons[next]?.focus();
  }, []);

  // Manual activation: the arrow keys move focus without selecting, so the
  // selection is the wrong thing to hang the tab stop on once the user has
  // moved. Until they do, the selected item is exactly where it belongs.
  const { rovingId, onItemFocus } = useRovingTabStop(
    props.items.find((item) => item.id === props.activeId && !item.disabled)
      ?.id ??
      props.items.find((item) => !item.disabled)?.id ??
      null
  );

  const size = props.size ?? 'md';

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label={props.ariaLabel}
      className={joinClassNames(
        'kglab-toggle-group',
        size !== 'md' ? `kglab-toggle-group--${size}` : undefined,
        props.className
      )}
      onKeyDown={handleKeyDown}
    >
      {props.items.map((item) => {
        const isActive = item.id === props.activeId;

        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={isActive}
            tabIndex={item.id === rovingId ? 0 : -1}
            disabled={item.disabled}
            className="kglab-toggle-group-btn"
            onFocus={() => onItemFocus(item.id)}
            onClick={() => props.onSelect(item.id)}
          >
            {item.icon != null ? (
              <span className="kglab-toggle-group-icon" aria-hidden="true">
                {item.icon}
              </span>
            ) : null}
            {item.label}
          </button>
        );
      })}
      {indicator ? (
        <div
          className="kglab-toggle-group-indicator"
          aria-hidden="true"
          style={{
            insetInlineStart: `${indicator.left}px`,
            inlineSize: `${indicator.width}px`,
            transition: hasAnimated.current ? undefined : 'none',
          }}
        />
      ) : null}
    </div>
  );
}
