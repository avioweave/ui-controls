import { type KeyboardEvent, type ReactNode, useCallback, useRef } from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_PRESS } from '../audio/audio-cue-names.ts';
import { useRovingTabStop } from '../internal/use-roving-tab-stop.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './radial-menu.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';

export type RadialMenuItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export function RadialMenu(props: {
  items: RadialMenuItem[];
  radius?: number;
  center?: ReactNode;
  onSelect?: (id: string) => void;
  /** Omit for the standard press cue; pass null to keep selections silent. */
  cue?: string | null;
  ariaLabel?: string;
  className?: string;
}) {
  const publish = useAudioCue();
  const cueName = props.cue === undefined ? CUE_PRESS : props.cue;
  const radius = props.radius ?? 4;
  const count = props.items.length;
  const size = (radius + 1.5) * 2;
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const { rovingId, onItemFocus } = useRovingTabStop(
    props.items.find((item) => !item.disabled)?.id ?? null
  );

  const focusItem = useCallback(
    (from: number, direction: 1 | -1) => {
      let next = from;
      for (let step = 0; step < count; step++) {
        next = (next + direction + count) % count;
        const el = itemRefs.current[next];
        if (el && !el.disabled) {
          el.focus();
          return;
        }
      }
    },
    [count]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent, index: number) => {
      if (hasCommandModifier(e)) return;

      // The ring is walked by angle, so there is no inline axis to mirror and
      // Left/Up share one step with Right/Down either way (#336).
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        focusItem(index, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        focusItem(index, -1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        focusItem(count - 1, 1);
      } else if (e.key === 'End') {
        e.preventDefault();
        focusItem(0, -1);
      }
    },
    [focusItem, count]
  );

  return (
    <div
      className={joinClassNames('kglab-radial-menu', props.className)}
      role="toolbar"
      aria-label={props.ariaLabel ?? 'Radial menu'}
      style={{ width: `${size}rem`, height: `${size}rem` }}
    >
      {props.center != null ? (
        <span className="kglab-radial-menu-center">{props.center}</span>
      ) : null}
      {props.items.map((item, i) => {
        const angle = (2 * Math.PI * i) / count - Math.PI / 2;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const delay = i * 40;
        return (
          <button
            key={item.id}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            type="button"
            className="kglab-radial-menu-item"
            tabIndex={item.id === rovingId ? 0 : -1}
            style={{
              transform: `translate(${x}rem, ${y}rem)`,
              animationDelay: `${delay}ms`,
            }}
            disabled={item.disabled}
            aria-label={item.label}
            onFocus={() => onItemFocus(item.id)}
            onClick={() => {
              if (cueName !== null) publish({ name: cueName });
              props.onSelect?.(item.id);
            }}
            onKeyDown={(e) => handleKeyDown(e, i)}
          >
            {item.icon ?? item.label.charAt(0)}
          </button>
        );
      })}
    </div>
  );
}
