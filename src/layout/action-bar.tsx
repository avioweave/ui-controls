import { memo, type ReactNode, useCallback, useEffect, useRef } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import './action-bar.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { isTextEntryTarget } from '../internal/keyboard-target.ts';

export type ActionBarSlot = {
  id: string;
  icon: ReactNode;
  label: string;
  keybind?: string;
  cooldown?: string;
  active?: boolean;
  disabled?: boolean;
};

const ActionBarSlotButton = memo(function ActionBarSlotButton(props: {
  slot: ActionBarSlot;
  onActivate?: (id: string) => void;
}) {
  const { slot, onActivate } = props;

  return (
    <button
      type="button"
      className={joinClassNames(
        'kglab-action-bar-slot',
        slot.active && 'kglab-action-bar-slot-active'
      )}
      aria-label={slot.label}
      disabled={slot.disabled ?? slot.cooldown != null}
      onClick={() => onActivate?.(slot.id)}
    >
      <span className="kglab-action-bar-icon" aria-hidden="true">
        {slot.icon}
      </span>
      {slot.keybind != null ? (
        <span className="kglab-action-bar-keybind" aria-hidden="true">
          {slot.keybind}
        </span>
      ) : null}
      {slot.cooldown != null ? (
        <>
          <span className="kglab-action-bar-cooldown" aria-hidden="true" />
          <span className="kglab-action-bar-cooldown-label" aria-hidden="true">
            {slot.cooldown}
          </span>
        </>
      ) : null}
    </button>
  );
});

export function ActionBar(props: {
  slots: readonly (ActionBarSlot | null)[];
  onActivate?: (id: string) => void;
  bindKeyboard?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const onActivateRef = useRef(props.onActivate);
  onActivateRef.current = props.onActivate;
  const slotsRef = useRef(props.slots);
  slotsRef.current = props.slots;

  const handleGlobalKey = useCallback((event: KeyboardEvent) => {
    // The keybind is a bare character the caller chose, matched on `window`.
    // Without this, a slot bound to `r` cancels Ctrl+R and reloads nothing.
    if (hasCommandModifier(event)) return;
    // ...and without this, the same slot fires while the player types `r` into
    // a search box on the same page, and `preventDefault()` eats the letter.
    if (isTextEntryTarget(event)) return;

    const slots = slotsRef.current;
    for (const slot of slots) {
      if (
        slot?.keybind != null &&
        !slot.disabled &&
        slot.cooldown == null &&
        event.key === slot.keybind
      ) {
        event.preventDefault();
        onActivateRef.current?.(slot.id);
        return;
      }
    }
  }, []);

  useEffect(() => {
    if (!props.bindKeyboard) return;

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [props.bindKeyboard, handleGlobalKey]);

  return (
    <div
      role="toolbar"
      aria-label={props.ariaLabel ?? 'Action bar'}
      className={joinClassNames('kglab-action-bar', props.className)}
    >
      {props.slots.map((slot, index) =>
        slot != null ? (
          <ActionBarSlotButton
            key={slot.id}
            slot={slot}
            {...(props.onActivate != null
              ? { onActivate: props.onActivate }
              : {})}
          />
        ) : (
          <div
            key={`empty-${index}`}
            className="kglab-action-bar-slot kglab-action-bar-slot-empty"
            role="presentation"
            aria-hidden="true"
          />
        )
      )}
    </div>
  );
}
