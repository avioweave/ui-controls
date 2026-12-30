import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_NAVIGATE } from '../audio/audio-cue-names.ts';
import {
  inlineKeyStep,
  isInlineReversed,
} from '../internal/inline-direction.ts';
import { inlineStartOffset } from '../internal/inline-start-offset.ts';
import { useRovingTabStop } from '../internal/use-roving-tab-stop.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { useRemeasure } from '../internal/use-remeasure.ts';
import { useCommittedCue } from '../internal/use-committed-cue.ts';
import './tab-bar.css';

export type TabBarItem = {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
};

export function TabBar(props: {
  items: TabBarItem[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const propose = useCommittedCue(props.activeId, useAudioCue());
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
  } | null>(null);
  const hasAnimated = useRef(false);

  const updateIndicator = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const active = list.querySelector<HTMLButtonElement>(
      '[role="tab"][aria-selected="true"]'
    );
    if (!active) {
      setIndicator(null);
      return;
    }
    const listRect = list.getBoundingClientRect();
    const tabRect = active.getBoundingClientRect();
    const left = inlineStartOffset(
      listRect,
      tabRect,
      list.scrollLeft,
      isInlineReversed(list)
    );
    const width = tabRect.width;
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

  // The strip can change width without any prop changing - a resize, a
  // sibling panel opening, a webfont reflowing the labels - and the underline
  // is then measuring a strip that is no longer there.
  useRemeasure(updateIndicator, true, listRef);

  // The strip is a flex row, so `dir="rtl"` draws the tab after this one to
  // its left: the arrow names a place in the reading order, not a place on
  // screen, and `ArrowRight` there means the previous tab (#336).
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
    const tabs = listRef.current?.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]:not(:disabled)'
    );
    if (!tabs || tabs.length === 0) return;

    const focused = document.activeElement as HTMLElement;
    const currentIndex = Array.from(tabs).indexOf(focused as HTMLButtonElement);
    let next: number;

    if (key === 'Home') {
      next = 0;
    } else if (key === 'End') {
      next = tabs.length - 1;
    } else if (inlineKeyStep(key, listRef.current) === 1) {
      next = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
    } else {
      next = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
    }

    tabs[next]?.focus();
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

  const indicatorStyle: CSSProperties | undefined = indicator
    ? {
        insetInlineStart: `${indicator.left}px`,
        inlineSize: `${indicator.width}px`,
        transition: hasAnimated.current ? undefined : 'none',
      }
    : undefined;

  return (
    <div
      ref={listRef}
      role="tablist"
      className={joinClassNames('kglab-tab-bar', props.className)}
      onKeyDown={handleKeyDown}
    >
      {props.items.map((item) => {
        const isActive = item.id === props.activeId;

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={item.id === rovingId ? 0 : -1}
            disabled={item.disabled}
            className="kglab-tab-bar-tab"
            onFocus={() => onItemFocus(item.id)}
            onClick={() => {
              // Proposed, not played: the cue waits for `activeId` to move.
              propose({ name: CUE_NAVIGATE });
              props.onSelect(item.id);
            }}
          >
            {item.icon != null ? (
              <span className="kglab-tab-bar-icon" aria-hidden="true">
                {item.icon}
              </span>
            ) : null}
            {item.label}
            {item.badge != null ? (
              <span className="kglab-tab-bar-badge">{item.badge}</span>
            ) : null}
          </button>
        );
      })}
      {indicator ? (
        <div
          className="kglab-tab-bar-indicator"
          aria-hidden="true"
          style={indicatorStyle}
        />
      ) : null}
    </div>
  );
}
