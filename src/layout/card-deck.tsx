import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { formatCount } from '../utils/format-number.ts';
import './card-deck.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';

/** How many cards render in the stack, capped so deep decks do not pile up divs. */
export const CARD_DECK_STACK_SIZE = 3;

export type CardDeckProps = {
  /** Cards remaining in the deck. Negative values clamp to 0. */
  count: number;
  /** Total deck size, shown alongside `count` as `count/maxCount`. */
  maxCount?: number;
  /** Rendered on the top card. Defaults to a card-back pattern. */
  cardContent?: ReactNode;
  /** Rendered in place of the stack once `count` is 0. */
  emptyContent?: ReactNode;
  /** Called when the deck is drawn from by click, Enter, or Space. */
  onDraw?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

const defaultCardContent = (
  <div className="kglab-card-deck-pattern" aria-hidden="true" />
);

/*
 * A stack of cards with a remaining-count badge. Interactive only when the
 * caller supplies `onDraw`; clicking, Enter, and Space all draw a card, and
 * an empty deck cannot be drawn from even though it may still be focusable
 * so a screen reader can report it is out of cards.
 */
export function CardDeck(props: CardDeckProps) {
  const count = Number.isFinite(props.count)
    ? Math.max(0, Math.trunc(props.count))
    : 0;
  const disabled = props.disabled === true;
  const empty = count <= 0;
  const interactive = props.onDraw !== undefined;
  const canDraw = interactive && !disabled && !empty;

  const label =
    props.ariaLabel ??
    (props.maxCount !== undefined
      ? `Deck, ${formatCount(count)} of ${formatCount(props.maxCount)} cards left`
      : `Deck, ${formatCount(count)} card${count === 1 ? '' : 's'} left`);

  const draw = () => {
    if (!canDraw) return;
    props.onDraw?.();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (hasCommandModifier(event)) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    draw();
  };

  const stackDepth = empty ? 0 : Math.min(CARD_DECK_STACK_SIZE, count);
  const countDisplay =
    props.maxCount !== undefined
      ? `${formatCount(count)}/${formatCount(props.maxCount)}`
      : formatCount(count);

  return (
    <div
      className={joinClassNames(
        'kglab-card-deck',
        empty ? 'kglab-card-deck--empty' : undefined,
        disabled ? 'kglab-card-deck--disabled' : undefined,
        interactive ? 'kglab-card-deck--interactive' : undefined,
        props.className
      )}
      data-testid="kglab-card-deck"
      data-count={count}
      role={interactive ? 'button' : undefined}
      aria-label={interactive ? label : undefined}
      aria-disabled={interactive && (disabled || empty) ? true : undefined}
      tabIndex={interactive && !disabled ? 0 : undefined}
      onClick={interactive ? draw : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
    >
      <div className="kglab-card-deck-stack">
        {empty ? (
          <div
            className="kglab-card-deck-empty-slot"
            data-testid="kglab-card-deck-empty"
          >
            {props.emptyContent}
          </div>
        ) : (
          Array.from({ length: stackDepth }, (_, index) => {
            const top = index === stackDepth - 1;
            return (
              <div
                key={index}
                className="kglab-card-deck-card"
                data-testid={top ? 'kglab-card-deck-top' : undefined}
              >
                {top ? (props.cardContent ?? defaultCardContent) : null}
              </div>
            );
          })
        )}
      </div>
      {empty ? null : (
        <span
          className="kglab-card-deck-count"
          data-testid="kglab-card-deck-count"
        >
          {countDisplay}
        </span>
      )}
    </div>
  );
}
