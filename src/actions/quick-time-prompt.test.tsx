import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QuickTimePrompt } from './quick-time-prompt.tsx';

const timedProps = { timeLimitMs: 100, tickMs: 10 } as const;

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function remainingValue(): number {
  return Number(screen.getByRole('progressbar').getAttribute('aria-valuenow'));
}

describe('QuickTimePrompt', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the prompt key', () => {
    render(<QuickTimePrompt {...timedProps} promptKey="f" />);
    expect(screen.getByText('F')).toBeInTheDocument();
  });

  it('starts at full time remaining', () => {
    render(<QuickTimePrompt {...timedProps} promptKey="f" />);
    expect(remainingValue()).toBe(100);
  });

  it('counts down while active', () => {
    render(<QuickTimePrompt {...timedProps} promptKey="f" />);
    advance(50);
    expect(remainingValue()).toBe(50);
  });

  it('fires onFail when time expires', () => {
    const onFail = vi.fn();
    render(<QuickTimePrompt {...timedProps} promptKey="f" onFail={onFail} />);
    advance(100);
    expect(onFail).toHaveBeenCalledOnce();
  });

  it('fires onFail only once after expiry', () => {
    const onFail = vi.fn();
    render(<QuickTimePrompt {...timedProps} promptKey="f" onFail={onFail} />);
    advance(500);
    expect(onFail).toHaveBeenCalledOnce();
  });

  it('fires onSuccess when the correct key is pressed in time', () => {
    const onSuccess = vi.fn();
    render(
      <QuickTimePrompt {...timedProps} promptKey="f" onSuccess={onSuccess} />
    );
    advance(50);
    fireEvent.keyDown(window, { key: 'f' });
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it('matches the prompt key case-insensitively', () => {
    const onSuccess = vi.fn();
    render(
      <QuickTimePrompt {...timedProps} promptKey="f" onSuccess={onSuccess} />
    );
    fireEvent.keyDown(window, { key: 'F' });
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it('ignores auto-repeat keydowns', () => {
    const onSuccess = vi.fn();
    render(
      <QuickTimePrompt {...timedProps} promptKey="f" onSuccess={onSuccess} />
    );
    fireEvent.keyDown(window, { key: 'f', repeat: true });
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('does not fail on wrong key by default', () => {
    const onFail = vi.fn();
    render(<QuickTimePrompt {...timedProps} promptKey="f" onFail={onFail} />);
    fireEvent.keyDown(window, { key: 'g' });
    expect(onFail).not.toHaveBeenCalled();
  });

  it('fails on wrong key when failOnWrongKey is true', () => {
    const onFail = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        onFail={onFail}
        failOnWrongKey
      />
    );
    fireEvent.keyDown(window, { key: 'g' });
    expect(onFail).toHaveBeenCalledOnce();
  });

  it('ignores modifier keys when failOnWrongKey is true', () => {
    const onFail = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        onFail={onFail}
        failOnWrongKey
      />
    );
    fireEvent.keyDown(window, { key: 'Shift' });
    expect(onFail).not.toHaveBeenCalled();
  });

  it('ignores navigation keys when failOnWrongKey is true', () => {
    const onFail = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        onFail={onFail}
        failOnWrongKey
      />
    );
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(onFail).not.toHaveBeenCalled();
  });

  it('fires onSuccess when promptKey is a member of IGNORED_FAIL_KEYS', () => {
    const onSuccess = vi.fn();
    const onFail = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="ArrowUp"
        onSuccess={onSuccess}
        onFail={onFail}
        failOnWrongKey
      />
    );
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(onSuccess).toHaveBeenCalledOnce();
    expect(onFail).not.toHaveBeenCalled();
  });

  it('stops the timer after success', () => {
    const onFail = vi.fn();
    const onSuccess = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        onSuccess={onSuccess}
        onFail={onFail}
      />
    );
    advance(50);
    fireEvent.keyDown(window, { key: 'f' });
    advance(500);
    expect(onSuccess).toHaveBeenCalledOnce();
    expect(onFail).not.toHaveBeenCalled();
  });

  it('does not fire success after a fail', () => {
    const onSuccess = vi.fn();
    render(
      <QuickTimePrompt {...timedProps} promptKey="f" onSuccess={onSuccess} />
    );
    advance(100);
    fireEvent.keyDown(window, { key: 'f' });
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('does not start the timer when active is false', () => {
    const onFail = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        active={false}
        onFail={onFail}
      />
    );
    advance(500);
    expect(onFail).not.toHaveBeenCalled();
    expect(remainingValue()).toBe(100);
  });

  it('does not start the timer when disabled', () => {
    const onFail = vi.fn();
    render(
      <QuickTimePrompt {...timedProps} promptKey="f" disabled onFail={onFail} />
    );
    advance(500);
    expect(onFail).not.toHaveBeenCalled();
  });

  it('does not accept key input when disabled', () => {
    const onSuccess = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        disabled
        onSuccess={onSuccess}
      />
    );
    fireEvent.keyDown(window, { key: 'f' });
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('fails when the window loses focus', () => {
    const onFail = vi.fn();
    render(<QuickTimePrompt {...timedProps} promptKey="f" onFail={onFail} />);
    advance(50);
    fireEvent.blur(window);
    expect(onFail).toHaveBeenCalledOnce();
  });

  it('fires onSuccess when clicked', () => {
    const onSuccess = vi.fn();
    render(
      <QuickTimePrompt {...timedProps} promptKey="f" onSuccess={onSuccess} />
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it('shows the success state after pressing the key', () => {
    render(<QuickTimePrompt {...timedProps} promptKey="f" />);
    fireEvent.keyDown(window, { key: 'f' });
    expect(screen.getByTestId('kglab-quick-time-prompt')).toHaveClass(
      'kglab-quick-time-prompt--success'
    );
  });

  it('shows the fail state after time expires', () => {
    render(<QuickTimePrompt {...timedProps} promptKey="f" />);
    advance(100);
    expect(screen.getByTestId('kglab-quick-time-prompt')).toHaveClass(
      'kglab-quick-time-prompt--fail'
    );
  });

  it('labels the progressbar with time remaining', () => {
    render(<QuickTimePrompt {...timedProps} promptKey="f" />);
    expect(
      screen.getByRole('progressbar', { name: 'Press F time remaining' })
    ).toBeInTheDocument();
  });

  it('uses an explicit ariaLabel for the button', () => {
    render(
      <QuickTimePrompt {...timedProps} promptKey="f" ariaLabel="Dodge attack" />
    );
    expect(
      screen.getByRole('button', { name: 'Dodge attack' })
    ).toBeInTheDocument();
  });

  it('removes its window listeners on unmount', () => {
    const onSuccess = vi.fn();
    const { unmount } = render(
      <QuickTimePrompt {...timedProps} promptKey="f" onSuccess={onSuccess} />
    );
    unmount();
    fireEvent.keyDown(window, { key: 'f' });
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('shows remaining at 100 after success', () => {
    render(<QuickTimePrompt {...timedProps} promptKey="f" />);
    advance(50);
    fireEvent.keyDown(window, { key: 'f' });
    expect(remainingValue()).toBe(100);
  });

  it('shows remaining at 0 after fail', () => {
    render(<QuickTimePrompt {...timedProps} promptKey="f" />);
    advance(100);
    expect(remainingValue()).toBe(0);
  });

  it('ignores a second key press after success', () => {
    const onSuccess = vi.fn();
    const onFail = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        onSuccess={onSuccess}
        onFail={onFail}
        failOnWrongKey
      />
    );
    fireEvent.keyDown(window, { key: 'f' });
    fireEvent.keyDown(window, { key: 'g' });
    expect(onSuccess).toHaveBeenCalledOnce();
    expect(onFail).not.toHaveBeenCalled();
  });

  it('ignores a click after the result is set', () => {
    const onSuccess = vi.fn();
    render(
      <QuickTimePrompt {...timedProps} promptKey="f" onSuccess={onSuccess} />
    );
    advance(100);
    fireEvent.click(screen.getByRole('button'));
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('ignores a click when not active', () => {
    const onSuccess = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        active={false}
        onSuccess={onSuccess}
      />
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onSuccess).not.toHaveBeenCalled();
  });
});

describe('QuickTimePrompt under dropped ticks', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  /**
   * A stall the timer cannot report: the clock moves by `ms` while only the
   * ticks that actually fire arrive. This is what a long task on the main
   * thread, or a clamped background interval, does to a `setInterval` - the
   * missed fires are dropped rather than replayed.
   */
  function stall(ms: number) {
    const faked = performance.now.bind(performance);
    let lag = 0;

    vi.spyOn(performance, 'now').mockImplementation(() => faked() + lag);
    lag = ms;
  }

  it('fails on the time limit even when most of its ticks never fire', () => {
    const onFail = vi.fn();

    render(
      <QuickTimePrompt {...timedProps} promptKey="f" onFail={onFail} active />
    );

    stall(100);
    advance(10);

    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it('does not fail early when the ticks arrive on time', () => {
    const onFail = vi.fn();

    render(
      <QuickTimePrompt {...timedProps} promptKey="f" onFail={onFail} active />
    );

    advance(90);
    expect(onFail).not.toHaveBeenCalled();

    advance(10);
    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it('falls back to its own time limit when handed one it cannot read', () => {
    render(<QuickTimePrompt timeLimitMs={NaN} tickMs={10} promptKey="f" />);

    expect(remainingValue()).toBe(100);

    advance(500);

    const shown = remainingValue();

    expect(Number.isNaN(shown)).toBe(false);
    expect(shown).toBeGreaterThanOrEqual(0);
    expect(shown).toBeLessThanOrEqual(100);
  });
  /**
   * `Ctrl+R` is a reload, not a wrong answer. Failing the prompt on it would
   * punish the player for a press the page never sees the end of.
   */
  it('ignores a modified press entirely', () => {
    const onSuccess = vi.fn();
    const onFail = vi.fn();
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        failOnWrongKey
        onSuccess={onSuccess}
        onFail={onFail}
      />
    );
    advance(50);

    fireEvent.keyDown(window, { key: 'f', ctrlKey: true });
    fireEvent.keyDown(window, { key: 'r', ctrlKey: true });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onFail).not.toHaveBeenCalled();
  });

  it('does not fail the prompt on letters typed into a text field', () => {
    const onFail = vi.fn();
    const input = document.createElement('input');

    document.body.append(input);
    render(
      <QuickTimePrompt
        {...timedProps}
        promptKey="f"
        failOnWrongKey
        onFail={onFail}
      />
    );

    input.focus();
    act(() => {
      for (const key of ['h', 'e', 'l', 'l', 'o']) {
        input.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true })
        );
      }
    });

    expect(onFail).not.toHaveBeenCalled();
    input.remove();
  });
});
