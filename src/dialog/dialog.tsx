import { useEffect, useRef, type PropsWithChildren } from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_OPEN, CUE_CLOSE } from '../audio/audio-cue-names.ts';
import { IconButton } from '../layout/icon-button.tsx';
import { enterModal } from '../internal/dismiss-stack.ts';
import { trapTabFocus } from '../internal/trap-tab-focus.ts';
import { useReturnedFocus } from '../internal/use-returned-focus.ts';
import './dialog.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { isComposingKeyEvent } from '../internal/keyboard-target.ts';

export function ModalDialog(
  props: PropsWithChildren<{
    onClose: () => void;
    title: string;
    titleId: string;
    closeAriaLabel?: string;
    closeTitle?: string;
  }>
) {
  const publish = useAudioCue();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const openedRef = useRef(false);
  const modalRef = useRef<ReturnType<typeof enterModal> | null>(null);

  // Declared before the key handler so the place on the stack exists by the
  // time anything asks whether this dialog is on top of it.
  useEffect(() => {
    const element = dialogRef.current;
    if (element === null) return;

    const modal = enterModal(element);
    modalRef.current = modal;
    return () => {
      modal.release();
      modalRef.current = null;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+Tab changes browser tabs and must leave the trap alone. Shift is
      // not asked about: Shift+Tab is half of what the trap is here to do.
      if (hasCommandModifier(event)) return;
      // An `Escape` that dismisses an IME candidate window is not a request to
      // close the dialog - and the fields the user was typing into go with it.
      // Tab is guarded too: mid-composition it belongs to the IME as well.
      if (isComposingKeyEvent(event)) return;

      if (event.key === 'Escape') {
        // Every open layer listens for Escape, so without this guard one press
        // closes the whole stack - and a popover or context menu open inside
        // this dialog is on top of it. Read at call time: the stack changes
        // under a listener that is set up once.
        if (modalRef.current?.isTopmost() === false) return;

        publish({ name: CUE_CLOSE });
        props.onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      // Trapping is the other question. A nested dialog traps instead of this
      // one, but a popover inside it traps nothing - so this dialog goes on
      // holding the ring while the popover is up, or Tab walks out of a modal.
      if (modalRef.current?.isTopmostTrap() === false) return;

      trapTabFocus(event, dialogRef.current);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [props.onClose]);

  useReturnedFocus(closeButtonRef);

  useEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    publish({ name: CUE_OPEN });
  }, [publish]);

  return (
    <div
      className="kglab-dialog-backdrop"
      role="presentation"
      onClick={() => {
        publish({ name: CUE_CLOSE });
        props.onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="kglab-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={props.titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="kglab-dialog-head">
          <h3 id={props.titleId}>{props.title}</h3>
          <IconButton
            buttonRef={closeButtonRef}
            ariaLabel={props.closeAriaLabel ?? 'Close dialog'}
            cue={null}
            onClick={() => {
              publish({ name: CUE_CLOSE });
              props.onClose();
            }}
            title={props.closeTitle ?? 'Close'}
          >
            ×
          </IconButton>
        </div>
        {props.children}
      </div>
    </div>
  );
}
