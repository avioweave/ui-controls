import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FLIP_CARD_DURATION_MS, FlipCard } from './flip-card.tsx';

const setup = () => userEvent.setup();

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

const card = () => screen.getByTestId('kglab-flip-card');

afterEach(() => {
  vi.useRealTimers();
});

describe('FlipCard', () => {
  it('shows the front by default', () => {
    render(<FlipCard front="Ace" back="Back" />);
    expect(card()).toHaveAttribute('data-face', 'front');
    expect(card().className).not.toContain('kglab-flip-card--flipped');
  });

  it('honours defaultFace', () => {
    render(<FlipCard front="Ace" back="Back" defaultFace="back" />);
    expect(card()).toHaveAttribute('data-face', 'back');
  });

  it('keeps both faces mounted so the card cannot resize mid-turn', () => {
    render(<FlipCard front="Ace" back="Back" />);
    expect(screen.getByTestId('kglab-flip-card-front')).toHaveTextContent(
      'Ace'
    );
    expect(screen.getByTestId('kglab-flip-card-back')).toHaveTextContent(
      'Back'
    );
  });

  it('hides the face that is turned away from assistive tech', () => {
    render(<FlipCard front="Ace" back="Back" />);
    expect(screen.getByTestId('kglab-flip-card-back')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    expect(screen.getByTestId('kglab-flip-card-front')).not.toHaveAttribute(
      'aria-hidden'
    );
  });

  it('swaps which face is hidden after a flip', async () => {
    const user = setup();
    render(<FlipCard front="Ace" back="Back" />);
    await user.click(card());
    expect(screen.getByTestId('kglab-flip-card-front')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    expect(screen.getByTestId('kglab-flip-card-back')).not.toHaveAttribute(
      'aria-hidden'
    );
  });

  it('takes the turned-away face out of the tab order', async () => {
    const user = setup();
    render(
      <FlipCard front={<button>Play</button>} back={<button>Peek</button>} />
    );
    expect(screen.getByTestId('kglab-flip-card-back')).toHaveAttribute('inert');
    await user.click(card());
    expect(screen.getByTestId('kglab-flip-card-front')).toHaveAttribute(
      'inert'
    );
    expect(screen.getByTestId('kglab-flip-card-back')).not.toHaveAttribute(
      'inert'
    );
  });

  it('flips on click', async () => {
    const user = setup();
    const onFlip = vi.fn();
    render(<FlipCard front="Ace" back="Back" onFlip={onFlip} />);
    await user.click(card());
    expect(card()).toHaveAttribute('data-face', 'back');
    expect(onFlip).toHaveBeenCalledExactlyOnceWith('back');
  });

  it('flips back on a second click', async () => {
    const user = setup();
    const onFlip = vi.fn();
    render(<FlipCard front="Ace" back="Back" onFlip={onFlip} />);
    await user.click(card());
    await user.click(card());
    expect(card()).toHaveAttribute('data-face', 'front');
    expect(onFlip).toHaveBeenNthCalledWith(2, 'front');
  });

  it('flips on Enter', async () => {
    const user = setup();
    render(<FlipCard front="Ace" back="Back" />);
    card().focus();
    await user.keyboard('{Enter}');
    expect(card()).toHaveAttribute('data-face', 'back');
  });

  it('flips on Space', async () => {
    const user = setup();
    render(<FlipCard front="Ace" back="Back" />);
    card().focus();
    await user.keyboard(' ');
    expect(card()).toHaveAttribute('data-face', 'back');
  });

  it('ignores other keys', async () => {
    const user = setup();
    render(<FlipCard front="Ace" back="Back" />);
    card().focus();
    await user.keyboard('{ArrowRight}');
    expect(card()).toHaveAttribute('data-face', 'front');
  });

  it('exposes the showing face as a toggle button', async () => {
    const user = setup();
    render(<FlipCard front="Ace" back="Back" ariaLabel="Ace of spades" />);
    const button = screen.getByRole('button', { name: 'Ace of spades' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  it('is not a button, and not focusable, when not interactive', () => {
    render(<FlipCard front="Ace" back="Back" interactive={false} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(card()).not.toHaveAttribute('tabindex');
  });

  it('does not flip on click when not interactive', async () => {
    const user = setup();
    const onFlip = vi.fn();
    render(
      <FlipCard front="Ace" back="Back" interactive={false} onFlip={onFlip} />
    );
    await user.click(card());
    expect(card()).toHaveAttribute('data-face', 'front');
    expect(onFlip).not.toHaveBeenCalled();
  });

  it('does not flip when disabled', async () => {
    const user = setup();
    const onFlip = vi.fn();
    render(<FlipCard front="Ace" back="Back" disabled onFlip={onFlip} />);
    await user.click(card());
    card().focus();
    await user.keyboard('{Enter}');
    expect(card()).toHaveAttribute('data-face', 'front');
    expect(onFlip).not.toHaveBeenCalled();
  });

  it('marks itself disabled and unfocusable', () => {
    render(<FlipCard front="Ace" back="Back" disabled />);
    expect(card()).toHaveAttribute('aria-disabled', 'true');
    expect(card()).not.toHaveAttribute('tabindex');
  });

  it('does not own its face when controlled', async () => {
    const user = setup();
    const onFlip = vi.fn();
    render(<FlipCard front="Ace" back="Back" face="front" onFlip={onFlip} />);
    await user.click(card());
    expect(onFlip).toHaveBeenCalledExactlyOnceWith('back');
    expect(card()).toHaveAttribute('data-face', 'front');
  });

  it('follows a controlled face the parent does move', async () => {
    const user = setup();

    function Host() {
      const [face, setFace] = useState<'front' | 'back'>('front');
      return <FlipCard front="Ace" back="Back" face={face} onFlip={setFace} />;
    }

    render(<Host />);
    await user.click(card());
    expect(card()).toHaveAttribute('data-face', 'back');
  });

  it('applies the axis modifier', () => {
    render(<FlipCard front="Ace" back="Back" axis="vertical" />);
    expect(card().className).toContain('kglab-flip-card--vertical');
  });

  it('defaults to the horizontal axis', () => {
    render(<FlipCard front="Ace" back="Back" />);
    expect(card().className).toContain('kglab-flip-card--horizontal');
  });

  it('writes the duration to CSS so the transition matches the settle timer', () => {
    render(<FlipCard front="Ace" back="Back" durationMs={900} />);
    expect(card().style.getPropertyValue('--kglab-flip-card-duration')).toBe(
      '900ms'
    );
  });

  it('clamps a negative duration rather than writing it to CSS', () => {
    render(<FlipCard front="Ace" back="Back" durationMs={-50} />);
    expect(card().style.getPropertyValue('--kglab-flip-card-duration')).toBe(
      '0ms'
    );
  });

  it('marks itself as turning until the flip settles', () => {
    vi.useFakeTimers();
    render(<FlipCard front="Ace" back="Back" />);
    fireEvent.click(card());
    expect(card().className).toContain('kglab-flip-card--turning');
    advance(FLIP_CARD_DURATION_MS);
    expect(card().className).not.toContain('kglab-flip-card--turning');
  });

  it('reports the settled face once, after the turn', () => {
    vi.useFakeTimers();
    const onFlipEnd = vi.fn();
    render(<FlipCard front="Ace" back="Back" onFlipEnd={onFlipEnd} />);
    fireEvent.click(card());
    expect(onFlipEnd).not.toHaveBeenCalled();
    advance(FLIP_CARD_DURATION_MS);
    expect(onFlipEnd).toHaveBeenCalledExactlyOnceWith('back');
  });

  it('does not report a settled face on the first render', () => {
    vi.useFakeTimers();
    const onFlipEnd = vi.fn();
    render(
      <FlipCard
        front="Ace"
        back="Back"
        defaultFace="back"
        onFlipEnd={onFlipEnd}
      />
    );
    advance(FLIP_CARD_DURATION_MS * 2);
    expect(onFlipEnd).not.toHaveBeenCalled();
  });

  it('reports only the face it ends on when flipped again mid-turn', () => {
    vi.useFakeTimers();
    const onFlipEnd = vi.fn();
    render(<FlipCard front="Ace" back="Back" onFlipEnd={onFlipEnd} />);
    fireEvent.click(card());
    advance(FLIP_CARD_DURATION_MS / 2);
    fireEvent.click(card());
    advance(FLIP_CARD_DURATION_MS);
    expect(onFlipEnd).toHaveBeenCalledExactlyOnceWith('front');
  });

  it('reports a settled face for a controlled flip too', () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <FlipCard front="Ace" back="Back" face="front" onFlipEnd={vi.fn()} />
    );
    const onFlipEnd = vi.fn();
    rerender(
      <FlipCard front="Ace" back="Back" face="back" onFlipEnd={onFlipEnd} />
    );
    advance(FLIP_CARD_DURATION_MS);
    expect(onFlipEnd).toHaveBeenCalledExactlyOnceWith('back');
  });

  it('does not fire a settled face after unmount', () => {
    vi.useFakeTimers();
    const onFlipEnd = vi.fn();
    const { unmount } = render(
      <FlipCard front="Ace" back="Back" onFlipEnd={onFlipEnd} />
    );
    fireEvent.click(card());
    unmount();
    advance(FLIP_CARD_DURATION_MS * 2);
    expect(onFlipEnd).not.toHaveBeenCalled();
  });

  it('keeps the caller className', () => {
    render(<FlipCard front="Ace" back="Back" className="table-card" />);
    expect(card().className).toContain('table-card');
  });
});

describe('FlipCard and an owner that disagrees', () => {
  it('goes on proposing the flip the owner has not taken', async () => {
    const user = userEvent.setup();
    const onFlip = vi.fn();

    render(<FlipCard front="Ace" back="Back" face="front" onFlip={onFlip} />);

    await user.click(card());
    await user.click(card());

    expect(onFlip.mock.calls.flat()).toEqual(['back', 'back']);
  });

  it('turns from the face the owner gave it, not the one it asked for', async () => {
    const user = setup();
    const seen: string[] = [];

    function Host() {
      const [face, setFace] = useState<'front' | 'back'>('front');
      return (
        <FlipCard
          front="Ace"
          back="Back"
          face={face}
          onFlip={(next) => {
            seen.push(next);
            setFace(next);
          }}
        />
      );
    }

    render(<Host />);
    await user.click(card());
    await user.click(card());

    expect(seen).toEqual(['back', 'front']);
  });

  it('still turns twice when it owns the face itself', async () => {
    const user = userEvent.setup();
    const onFlip = vi.fn();

    render(<FlipCard front="Ace" back="Back" onFlip={onFlip} />);

    await user.click(card());
    await user.click(card());

    expect(onFlip.mock.calls.flat()).toEqual(['back', 'front']);
  });
  /** `Ctrl+Enter` belongs to the browser, not the card. */
  it('leaves a modified activation to the browser', async () => {
    const user = userEvent.setup();
    const onFlip = vi.fn();
    render(<FlipCard front="F" back="B" onFlip={onFlip} />);
    screen.getByRole('button').focus();
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(onFlip).not.toHaveBeenCalled();
  });
});
