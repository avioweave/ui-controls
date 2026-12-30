import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CardDeck } from './card-deck.tsx';

const setup = () => userEvent.setup();

const deck = () => screen.getByTestId('kglab-card-deck');

describe('CardDeck', () => {
  it('renders the stack', () => {
    render(<CardDeck count={10} />);
    expect(deck()).toBeInTheDocument();
    expect(screen.getByTestId('kglab-card-deck-top')).toBeInTheDocument();
  });

  it('shows the count', () => {
    render(<CardDeck count={32} />);
    expect(screen.getByTestId('kglab-card-deck-count')).toHaveTextContent('32');
  });

  it('shows count over maxCount when maxCount is supplied', () => {
    render(<CardDeck count={32} maxCount={52} />);
    expect(screen.getByTestId('kglab-card-deck-count')).toHaveTextContent(
      '32/52'
    );
  });

  it('formats large counts', () => {
    render(<CardDeck count={1234} />);
    expect(screen.getByTestId('kglab-card-deck-count')).toHaveTextContent(
      '1,234'
    );
  });

  it('clamps a negative count to zero', () => {
    render(<CardDeck count={-5} />);
    expect(deck()).toHaveAttribute('data-count', '0');
  });

  it('caps the rendered stack depth', () => {
    render(<CardDeck count={999} />);
    expect(deck().querySelectorAll('.kglab-card-deck-card')).toHaveLength(3);
  });

  it('renders one card for a single-card deck', () => {
    render(<CardDeck count={1} />);
    expect(deck().querySelectorAll('.kglab-card-deck-card')).toHaveLength(1);
  });

  it('renders the default card-back pattern on the top card', () => {
    render(<CardDeck count={5} />);
    expect(
      screen
        .getByTestId('kglab-card-deck-top')
        .querySelector('.kglab-card-deck-pattern')
    ).toBeInTheDocument();
  });

  it('renders custom card content on the top card', () => {
    render(<CardDeck count={5} cardContent={<span>Ace</span>} />);
    expect(screen.getByTestId('kglab-card-deck-top')).toHaveTextContent('Ace');
  });

  it('shows the empty slot when count is zero', () => {
    render(<CardDeck count={0} />);
    expect(screen.getByTestId('kglab-card-deck-empty')).toBeInTheDocument();
    expect(screen.queryByTestId('kglab-card-deck-top')).toBeNull();
  });

  it('does not render a count badge when empty', () => {
    render(<CardDeck count={0} />);
    expect(screen.queryByTestId('kglab-card-deck-count')).toBeNull();
  });

  it('renders custom empty content', () => {
    render(<CardDeck count={0} emptyContent={<span>No cards</span>} />);
    expect(screen.getByTestId('kglab-card-deck-empty')).toHaveTextContent(
      'No cards'
    );
  });

  it('marks itself empty via class', () => {
    render(<CardDeck count={0} />);
    expect(deck().className).toContain('kglab-card-deck--empty');
  });

  it('is not a button when onDraw is not supplied', () => {
    render(<CardDeck count={10} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(deck()).not.toHaveAttribute('tabindex');
  });

  it('exposes itself as a button when onDraw is supplied', () => {
    render(<CardDeck count={10} onDraw={vi.fn()} ariaLabel="Deck" />);
    expect(screen.getByRole('button', { name: 'Deck' })).toBe(deck());
  });

  it('draws a card on click', async () => {
    const user = setup();
    const onDraw = vi.fn();
    render(<CardDeck count={10} onDraw={onDraw} />);
    await user.click(deck());
    expect(onDraw).toHaveBeenCalledTimes(1);
  });

  it('draws a card on Enter', async () => {
    const user = setup();
    const onDraw = vi.fn();
    render(<CardDeck count={10} onDraw={onDraw} />);
    deck().focus();
    await user.keyboard('{Enter}');
    expect(onDraw).toHaveBeenCalledTimes(1);
  });

  it('draws a card on Space', async () => {
    const user = setup();
    const onDraw = vi.fn();
    render(<CardDeck count={10} onDraw={onDraw} />);
    deck().focus();
    await user.keyboard(' ');
    expect(onDraw).toHaveBeenCalledTimes(1);
  });

  it('ignores other keys', async () => {
    const user = setup();
    const onDraw = vi.fn();
    render(<CardDeck count={10} onDraw={onDraw} />);
    deck().focus();
    await user.keyboard('{ArrowRight}');
    expect(onDraw).not.toHaveBeenCalled();
  });

  it('does not draw when the deck is empty', async () => {
    const user = setup();
    const onDraw = vi.fn();
    render(<CardDeck count={0} onDraw={onDraw} />);
    await user.click(deck());
    expect(onDraw).not.toHaveBeenCalled();
  });

  it('does not draw when disabled', async () => {
    const user = setup();
    const onDraw = vi.fn();
    render(<CardDeck count={10} onDraw={onDraw} disabled />);
    await user.click(deck());
    expect(onDraw).not.toHaveBeenCalled();
  });

  it('marks itself disabled', () => {
    render(<CardDeck count={10} onDraw={vi.fn()} disabled />);
    expect(deck()).toHaveAttribute('aria-disabled', 'true');
    expect(deck().className).toContain('kglab-card-deck--disabled');
  });

  it('is not focusable when disabled', () => {
    render(<CardDeck count={10} onDraw={vi.fn()} disabled />);
    expect(deck()).not.toHaveAttribute('tabindex');
  });

  it('stays focusable when empty so a screen reader can report it', () => {
    render(<CardDeck count={0} onDraw={vi.fn()} />);
    expect(deck()).toHaveAttribute('tabindex', '0');
  });

  it('marks an empty interactive deck as aria-disabled', () => {
    render(<CardDeck count={0} onDraw={vi.fn()} />);
    expect(deck()).toHaveAttribute('aria-disabled', 'true');
  });

  it('is focusable when interactive, enabled, and not empty', () => {
    render(<CardDeck count={10} onDraw={vi.fn()} />);
    expect(deck()).toHaveAttribute('tabindex', '0');
  });

  it('builds a default aria-label from the count', () => {
    render(<CardDeck count={1} onDraw={vi.fn()} />);
    expect(deck()).toHaveAttribute('aria-label', 'Deck, 1 card left');
  });

  it('pluralizes the default aria-label', () => {
    render(<CardDeck count={2} onDraw={vi.fn()} />);
    expect(deck()).toHaveAttribute('aria-label', 'Deck, 2 cards left');
  });

  it('includes maxCount in the default aria-label', () => {
    render(<CardDeck count={32} maxCount={52} onDraw={vi.fn()} />);
    expect(deck()).toHaveAttribute('aria-label', 'Deck, 32 of 52 cards left');
  });

  it('prefers a caller-supplied aria-label', () => {
    render(<CardDeck count={10} onDraw={vi.fn()} ariaLabel="Draw pile" />);
    expect(deck()).toHaveAttribute('aria-label', 'Draw pile');
  });

  it('has no aria-label when not interactive', () => {
    render(<CardDeck count={10} ariaLabel="Draw pile" />);
    expect(deck()).not.toHaveAttribute('aria-label');
  });

  it('keeps the caller className', () => {
    render(<CardDeck count={10} className="table-deck" />);
    expect(deck().className).toContain('table-deck');
  });

  it('treats NaN count as zero', () => {
    render(<CardDeck count={NaN} onDraw={vi.fn()} />);
    expect(deck()).toHaveAttribute('data-count', '0');
    expect(screen.getByTestId('kglab-card-deck-empty')).toBeInTheDocument();
    expect(deck()).toHaveAttribute('aria-disabled', 'true');
  });

  it('treats Infinity count as zero', () => {
    render(<CardDeck count={Infinity} />);
    expect(deck()).toHaveAttribute('data-count', '0');
    expect(screen.getByTestId('kglab-card-deck-empty')).toBeInTheDocument();
  });

  it('does not fire onDraw for a NaN-count deck', async () => {
    const user = setup();
    const onDraw = vi.fn();
    render(<CardDeck count={NaN} onDraw={onDraw} />);
    await user.click(deck());
    expect(onDraw).not.toHaveBeenCalled();
  });
  /** `Ctrl+Enter` belongs to the browser, not the deck. */
  it('leaves a modified activation to the browser', async () => {
    const user = setup();
    const onDraw = vi.fn();
    render(<CardDeck count={10} onDraw={onDraw} />);
    deck().focus();
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(onDraw).not.toHaveBeenCalled();
  });
});
