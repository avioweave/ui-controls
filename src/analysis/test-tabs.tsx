import { type KeyboardEvent, type ReactNode, useRef } from 'react';
import { inlineKeyStep } from '../internal/inline-direction.ts';
import { useRovingTabStop } from '../internal/use-roving-tab-stop.ts';
import './analysis-surface.css';

export function TestTabs<T extends string>(props: {
  activeId: T;
  onSelect: (id: T) => void;
  options: readonly { id: T; label: ReactNode }[];
  panelId?: string;
  idPrefix?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const { rovingId, onItemFocus } = useRovingTabStop(
    props.options.find((option) => option.id === props.activeId)?.id ??
      props.options[0]?.id ??
      null
  );

  // The strip mirrors under `dir="rtl"` like the published one, so the
  // arrows follow the reading order rather than the screen (#336).
  function handleKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (
      key !== 'ArrowLeft' &&
      key !== 'ArrowRight' &&
      key !== 'Home' &&
      key !== 'End'
    )
      return;

    event.preventDefault();
    const tabs =
      listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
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
  }

  return (
    <div
      ref={listRef}
      className="kglab-test-tab-bar"
      role="tablist"
      onKeyDown={handleKeyDown}
    >
      {props.options.map((option) => {
        const isActive = props.activeId === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={isActive ? props.panelId : undefined}
            tabIndex={option.id === rovingId ? 0 : -1}
            onFocus={() => onItemFocus(option.id)}
            onClick={() => props.onSelect(option.id)}
            className={`kglab-test-tab${isActive ? ' is-active' : ''}`}
            {...(props.idPrefix
              ? { id: `${props.idPrefix}-tab-${option.id}` }
              : {})}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
