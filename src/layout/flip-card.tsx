import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './flip-card.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';

export type FlipCardFace = 'front' | 'back';
export type FlipCardAxis = 'horizontal' | 'vertical';

export const FLIP_CARD_DURATION_MS = 420;

export type FlipCardProps = {
  /** Face-up content. Rendered whether or not it is the showing face. */
  front: ReactNode;
  /** Face-down content — the card back in a card game. */
  back: ReactNode;
  /** Controlled showing face. Omit to let the card own its own state. */
  face?: FlipCardFace;
  /** Uncontrolled starting face. Ignored when `face` is supplied. Default `front`. */
  defaultFace?: FlipCardFace;
  /** Axis the card turns around. Default `horizontal` (turns left/right). */
  axis?: FlipCardAxis;
  /** Flip on click and Enter/Space. Default true. */
  interactive?: boolean;
  /** Turn length in ms, also written to CSS so the transition matches. Default 420. */
  durationMs?: number;
  /** Called with the face the card is turning to, before the turn finishes. */
  onFlip?: (face: FlipCardFace) => void;
  /** Called with the showing face once the turn has finished. */
  onFlipEnd?: (face: FlipCardFace) => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

const other = (face: FlipCardFace): FlipCardFace =>
  face === 'front' ? 'back' : 'front';

/*
 * A two-sided surface that turns between its faces.
 *
 * Both faces are always mounted so the card has the height of its tallest side
 * and neither side remounts mid-turn; the hidden one is taken out of the
 * accessibility tree and out of the tab order rather than unmounted, so a
 * screen reader reads only the side a sighted player can see.
 */
export function FlipCard(props: FlipCardProps) {
  const {
    axis = 'horizontal',
    interactive = true,
    durationMs = FLIP_CARD_DURATION_MS,
    defaultFace = 'front',
  } = props;
  const disabled = props.disabled === true;
  const controlled = props.face !== undefined;
  const [ownFace, setOwnFace] = useState<FlipCardFace>(defaultFace);
  const face = props.face ?? ownFace;

  const onFlipRef = useLatestRef(props.onFlip);
  const onFlipEndRef = useLatestRef(props.onFlipEnd);
  const [turning, setTurning] = useState(false);
  const settleRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(
    null
  );

  // The turn is a CSS transition, so the settle timer is the only signal that
  // it finished. Restart it on every face change, including controlled ones.
  const firstRef = useRef(true);
  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return;
    }

    setTurning(true);
    settleRef.current = globalThis.setTimeout(
      () => {
        settleRef.current = null;
        setTurning(false);
        onFlipEndRef.current?.(face);
      },
      Math.max(0, durationMs)
    );

    return () => {
      if (settleRef.current === null) return;
      globalThis.clearTimeout(settleRef.current);
      settleRef.current = null;
    };
  }, [face, durationMs, onFlipEndRef]);

  /**
   * The face `flip` turns away from, and it is only ours to remember when the
   * card owns its face.
   *
   * Uncontrolled, it is what lets two activations batched into one commit turn
   * the card twice rather than twice to the same side. Controlled, the owner
   * holds the face: writing our own proposal here made the card believe an
   * answer nobody had given it, so a `face="front"` card whose owner ignores
   * `onFlip` asked for `back` and then for `front` - the second click proposing
   * the face already on screen. A rejected proposal is made again.
   */
  const ownFaceRef = useRef(ownFace);
  ownFaceRef.current = ownFace;

  const flip = useCallback(() => {
    if (disabled || !interactive) return;

    const next = other(props.face ?? ownFaceRef.current);
    if (!controlled) {
      ownFaceRef.current = next;
      setOwnFace(next);
    }
    onFlipRef.current?.(next);
  }, [controlled, props.face, disabled, interactive, onFlipRef]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (hasCommandModifier(event)) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    flip();
  };

  const label = props.ariaLabel ?? 'Card';
  const showingBack = face === 'back';

  return (
    <div
      className={joinClassNames(
        'kglab-flip-card',
        `kglab-flip-card--${axis}`,
        showingBack ? 'kglab-flip-card--flipped' : undefined,
        turning ? 'kglab-flip-card--turning' : undefined,
        disabled ? 'kglab-flip-card--disabled' : undefined,
        interactive ? 'kglab-flip-card--interactive' : undefined,
        props.className
      )}
      style={
        {
          '--kglab-flip-card-duration': `${Math.max(0, durationMs)}ms`,
        } as CSSProperties
      }
      data-face={face}
      data-testid="kglab-flip-card"
      role={interactive ? 'button' : undefined}
      aria-pressed={interactive ? showingBack : undefined}
      aria-label={interactive ? label : undefined}
      aria-disabled={interactive && disabled ? true : undefined}
      tabIndex={interactive && !disabled ? 0 : undefined}
      onClick={interactive ? flip : undefined}
      onKeyDown={interactive && !disabled ? onKeyDown : undefined}
    >
      <div className="kglab-flip-card-inner">
        <div
          className="kglab-flip-card-face kglab-flip-card-face--front"
          data-testid="kglab-flip-card-front"
          aria-hidden={showingBack || undefined}
          inert={showingBack || undefined}
        >
          {props.front}
        </div>
        <div
          className="kglab-flip-card-face kglab-flip-card-face--back"
          data-testid="kglab-flip-card-back"
          aria-hidden={!showingBack || undefined}
          inert={!showingBack || undefined}
        >
          {props.back}
        </div>
      </div>
    </div>
  );
}
