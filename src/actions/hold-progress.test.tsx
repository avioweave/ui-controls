import {
  act,
  createEvent,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HoldProgress } from './hold-progress.tsx';

// Every timing assertion below uses holdDurationMs=100 with tickMs=10, so "five ticks" is
// exactly 50% and there is no rounding to reason about.
const holdProps = { holdDurationMs: 100, tickMs: 10 } as const;

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function progressValue(): number {
  return Number(screen.getByRole('progressbar').getAttribute('aria-valuenow'));
}

describe('HoldProgress', () => {
  // jsdom has no pointer capture, and the target takes the pointer on the
  // first pointerdown - same stub `DirectionPad`'s and `CameraControls`'
  // suites use. `getBoundingClientRect` is jsdom's all-zero rect, so every
  // fixture below states the box it wants to be inside or outside of.
  let capture: ReturnType<typeof vi.fn<(pointerId: number) => void>>;

  beforeEach(() => {
    vi.useFakeTimers();
    capture = vi.fn<(pointerId: number) => void>();
    Element.prototype.setPointerCapture = capture;
    Element.prototype.releasePointerCapture = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Give the target a box so a pointer position can be inside or outside it. */
  function boxOf(target: HTMLElement) {
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      left: 10,
      top: 10,
      right: 110,
      bottom: 50,
      x: 10,
      y: 10,
      width: 100,
      height: 40,
      toJSON: () => ({}),
    });
  }

  it('renders the prompt text', () => {
    render(<HoldProgress {...holdProps}>Hold E to interact</HoldProgress>);

    expect(screen.getByText('Hold E to interact')).toBeInTheDocument();
  });

  it('starts at zero progress', () => {
    render(<HoldProgress {...holdProps}>Hold E to interact</HoldProgress>);

    expect(progressValue()).toBe(0);
  });

  it('does not advance until the hold starts', () => {
    render(<HoldProgress {...holdProps}>Hold E to interact</HoldProgress>);

    advance(1000);

    expect(progressValue()).toBe(0);
  });

  it('advances while the pointer is held', () => {
    render(<HoldProgress {...holdProps}>Hold E to interact</HoldProgress>);

    fireEvent.pointerDown(screen.getByRole('button'));
    advance(50);

    expect(progressValue()).toBe(50);
  });

  it('fires onComplete once the full duration is held', () => {
    const onComplete = vi.fn();

    render(
      <HoldProgress {...holdProps} onComplete={onComplete}>
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.pointerDown(screen.getByRole('button'));
    advance(50);
    expect(onComplete).not.toHaveBeenCalled();

    advance(50);
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('stops the timer at completion instead of firing repeatedly', () => {
    const onComplete = vi.fn();

    render(
      <HoldProgress {...holdProps} onComplete={onComplete}>
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.pointerDown(screen.getByRole('button'));
    advance(1000);

    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('resets and cancels when the pointer is released early', () => {
    const onComplete = vi.fn();
    const onCancel = vi.fn();

    render(
      <HoldProgress {...holdProps} onComplete={onComplete} onCancel={onCancel}>
        Hold E to interact
      </HoldProgress>
    );

    const target = screen.getByRole('button');
    fireEvent.pointerDown(target);
    advance(50);
    fireEvent.pointerUp(target);

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onComplete).not.toHaveBeenCalled();
    expect(progressValue()).toBe(0);
  });

  it('cancels a hold released in the same tick it started', () => {
    // The hold is tracked synchronously rather than through a state updater, so a press
    // and release inside one event loop turn is still a cancelled hold, not a no-op.
    const onCancel = vi.fn();

    render(
      <HoldProgress {...holdProps} onCancel={onCancel}>
        Hold E to interact
      </HoldProgress>
    );

    const target = screen.getByRole('button');
    fireEvent.pointerDown(target);
    fireEvent.pointerUp(target);

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('does not cancel when nothing was being held', () => {
    const onCancel = vi.fn();

    render(
      <HoldProgress {...holdProps} onCancel={onCancel}>
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.pointerUp(screen.getByRole('button'));

    expect(onCancel).not.toHaveBeenCalled();
  });

  it('does not cancel after a hold completes', () => {
    const onCancel = vi.fn();

    render(
      <HoldProgress {...holdProps} onCancel={onCancel}>
        Hold E to interact
      </HoldProgress>
    );

    const target = screen.getByRole('button');
    fireEvent.pointerDown(target);
    advance(100);
    fireEvent.pointerUp(target);

    expect(onCancel).not.toHaveBeenCalled();
  });

  it('cancels when the pointer moves off the target mid-hold', () => {
    const onCancel = vi.fn();

    render(
      <HoldProgress {...holdProps} onCancel={onCancel}>
        Hold E to interact
      </HoldProgress>
    );

    const target = screen.getByRole('button');
    boxOf(target);
    fireEvent.pointerDown(target);
    advance(50);
    fireEvent.pointerMove(target, { clientX: 200, clientY: 30 });

    expect(onCancel).toHaveBeenCalledOnce();
    expect(progressValue()).toBe(0);
  });

  it('keeps holding while the pointer moves inside the target', () => {
    const onCancel = vi.fn();

    render(
      <HoldProgress {...holdProps} onCancel={onCancel}>
        Hold E to interact
      </HoldProgress>
    );

    const target = screen.getByRole('button');
    boxOf(target);
    fireEvent.pointerDown(target);
    advance(50);
    fireEvent.pointerMove(target, { clientX: 60, clientY: 30 });
    advance(20);

    expect(onCancel).not.toHaveBeenCalled();
    expect(progressValue()).toBe(70);
  });

  it('ignores a move when nothing is being held', () => {
    const onCancel = vi.fn();

    render(
      <HoldProgress {...holdProps} onCancel={onCancel}>
        Hold E to interact
      </HoldProgress>
    );

    const target = screen.getByRole('button');
    boxOf(target);
    fireEvent.pointerMove(target, { clientX: 200, clientY: 30 });

    expect(onCancel).not.toHaveBeenCalled();
  });

  it('takes the pointer so a finger that wanders still reports here', () => {
    render(<HoldProgress {...holdProps}>Hold E to interact</HoldProgress>);

    fireEvent.pointerDown(screen.getByRole('button'), { pointerId: 7 });

    expect(capture).toHaveBeenCalledWith(7);
  });

  it('cancels when the user agent takes the pointer away', () => {
    const onCancel = vi.fn();
    const onComplete = vi.fn();

    render(
      <HoldProgress {...holdProps} onCancel={onCancel} onComplete={onComplete}>
        Hold E to interact
      </HoldProgress>
    );

    const target = screen.getByRole('button');
    fireEvent.pointerDown(target);
    advance(50);
    fireEvent.pointerCancel(target);
    // Well past the full duration: a hold nobody is holding must not finish.
    advance(200);

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onComplete).not.toHaveBeenCalled();
    expect(progressValue()).toBe(0);
  });

  it('cancels when capture is lost without a pointerup', () => {
    const onCancel = vi.fn();
    const onComplete = vi.fn();

    render(
      <HoldProgress {...holdProps} onCancel={onCancel} onComplete={onComplete}>
        Hold E to interact
      </HoldProgress>
    );

    const target = screen.getByRole('button');
    fireEvent.pointerDown(target);
    advance(50);
    fireEvent.lostPointerCapture(target);
    advance(200);

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('advances while the configured key is held', () => {
    render(
      <HoldProgress {...holdProps} holdKey="e">
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.keyDown(window, { key: 'e' });
    advance(50);

    expect(progressValue()).toBe(50);
  });

  it('matches the hold key case-insensitively', () => {
    render(
      <HoldProgress {...holdProps} holdKey="e">
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.keyDown(window, { key: 'E' });
    advance(50);

    expect(progressValue()).toBe(50);
  });

  it('ignores keys other than the hold key', () => {
    render(
      <HoldProgress {...holdProps} holdKey="e">
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.keyDown(window, { key: 'q' });
    advance(50);

    expect(progressValue()).toBe(0);
  });

  it('ignores auto-repeat so a held key reaches completion', () => {
    const onComplete = vi.fn();

    render(
      <HoldProgress {...holdProps} holdKey="e" onComplete={onComplete}>
        Hold E to interact
      </HoldProgress>
    );

    // A real keyboard emits repeats for the whole hold. Treating each as a fresh press
    // would reset progress every repeat and the prompt would never finish.
    fireEvent.keyDown(window, { key: 'e' });
    for (let elapsed = 0; elapsed < 100; elapsed += 10) {
      advance(10);
      fireEvent.keyDown(window, { key: 'e', repeat: true });
    }

    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('cancels the hold when the key is released early', () => {
    const onCancel = vi.fn();

    render(
      <HoldProgress {...holdProps} holdKey="e" onCancel={onCancel}>
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.keyDown(window, { key: 'e' });
    advance(50);
    fireEvent.keyUp(window, { key: 'e' });

    expect(onCancel).toHaveBeenCalledOnce();
    expect(progressValue()).toBe(0);
  });

  it('cancels the hold when the window loses focus', () => {
    const onComplete = vi.fn();
    const onCancel = vi.fn();

    render(
      <HoldProgress
        {...holdProps}
        holdKey="e"
        onComplete={onComplete}
        onCancel={onCancel}
      >
        Hold E to interact
      </HoldProgress>
    );

    // The key-up never arrives once focus is gone, so without this the prompt would
    // complete on its own while the player is somewhere else.
    fireEvent.keyDown(window, { key: 'e' });
    advance(50);
    fireEvent.blur(window);
    advance(500);

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('does not start a hold while disabled', () => {
    const onComplete = vi.fn();

    render(
      <HoldProgress {...holdProps} holdKey="e" disabled onComplete={onComplete}>
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.keyDown(window, { key: 'e' });
    advance(500);

    expect(onComplete).not.toHaveBeenCalled();
    expect(progressValue()).toBe(0);
  });

  it('cancels an in-flight hold when it becomes disabled', () => {
    const onComplete = vi.fn();
    const onCancel = vi.fn();

    const { rerender } = render(
      <HoldProgress
        {...holdProps}
        holdKey="e"
        onComplete={onComplete}
        onCancel={onCancel}
      >
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.keyDown(window, { key: 'e' });
    advance(50);

    rerender(
      <HoldProgress
        {...holdProps}
        holdKey="e"
        disabled
        onComplete={onComplete}
        onCancel={onCancel}
      >
        Hold E to interact
      </HoldProgress>
    );
    advance(500);

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('disables the target button when disabled', () => {
    render(
      <HoldProgress {...holdProps} disabled>
        Hold E to interact
      </HoldProgress>
    );

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('reports a caller-supplied progress value', () => {
    render(
      <HoldProgress {...holdProps} progress={42}>
        Hold E to interact
      </HoldProgress>
    );

    expect(progressValue()).toBe(42);
  });

  it('clamps a caller-supplied progress value to 0-100', () => {
    const { rerender } = render(
      <HoldProgress {...holdProps} progress={-20}>
        Hold E to interact
      </HoldProgress>
    );
    expect(progressValue()).toBe(0);

    rerender(
      <HoldProgress {...holdProps} progress={180}>
        Hold E to interact
      </HoldProgress>
    );
    expect(progressValue()).toBe(100);
  });

  it('starts no timer while progress is caller-owned', () => {
    const onComplete = vi.fn();

    render(
      <HoldProgress
        {...holdProps}
        progress={90}
        holdKey="e"
        onComplete={onComplete}
      >
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.keyDown(window, { key: 'e' });
    advance(500);

    expect(onComplete).not.toHaveBeenCalled();
    expect(progressValue()).toBe(90);
  });

  it('labels the progressbar from the prompt text', () => {
    render(<HoldProgress {...holdProps}>Hold E to interact</HoldProgress>);

    expect(
      screen.getByRole('progressbar', { name: 'Hold E to interact progress' })
    ).toBeInTheDocument();
  });

  it('prefers an explicit ariaLabel over the prompt text', () => {
    render(
      <HoldProgress {...holdProps} ariaLabel="Revive teammate">
        Hold E
      </HoldProgress>
    );

    expect(
      screen.getByRole('button', { name: 'Revive teammate' })
    ).toBeInTheDocument();
  });

  it('applies the tone modifier class', () => {
    render(
      <HoldProgress {...holdProps} tone="danger">
        Hold E to interact
      </HoldProgress>
    );

    expect(screen.getByTestId('kglab-hold-progress')).toHaveClass(
      'kglab-hold-progress--danger'
    );
  });

  it('removes its window listeners on unmount', () => {
    const onComplete = vi.fn();

    const { unmount } = render(
      <HoldProgress {...holdProps} holdKey="e" onComplete={onComplete}>
        Hold E to interact
      </HoldProgress>
    );

    unmount();
    fireEvent.keyDown(window, { key: 'e' });
    advance(500);

    expect(onComplete).not.toHaveBeenCalled();
  });
  describe('a second pointer', () => {
    /**
     * A hold is a commitment over time, which is the interaction a stray touch
     * is most likely to land in the middle of. It used to cancel one at 80%.
     */
    it('neither starts nor cancels a hold it did not start', () => {
      const onComplete = vi.fn();
      const onCancel = vi.fn();
      render(
        <HoldProgress
          {...holdProps}
          onComplete={onComplete}
          onCancel={onCancel}
        >
          Hold E to interact
        </HoldProgress>
      );
      const target = screen.getByRole('button');
      boxOf(target);

      fireEvent.pointerDown(target, {
        pointerId: 1,
        clientX: 50,
        clientY: 30,
      });
      advance(80);
      expect(progressValue()).toBe(80);

      fireEvent.pointerDown(target, {
        pointerId: 2,
        clientX: 50,
        clientY: 30,
      });
      fireEvent.pointerUp(target, { pointerId: 2 });
      expect(onCancel).not.toHaveBeenCalled();
      expect(progressValue()).toBe(80);

      advance(20);
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('ignores a move from a finger that is not holding', () => {
      const onCancel = vi.fn();
      render(
        <HoldProgress {...holdProps} onCancel={onCancel}>
          Hold E to interact
        </HoldProgress>
      );
      const target = screen.getByRole('button');
      boxOf(target);

      fireEvent.pointerDown(target, {
        pointerId: 1,
        clientX: 50,
        clientY: 30,
      });
      advance(50);
      // Outside the box - a move from the holding finger would cancel here.
      fireEvent.pointerMove(target, {
        pointerId: 2,
        clientX: 500,
        clientY: 500,
      });

      expect(onCancel).not.toHaveBeenCalled();
      expect(progressValue()).toBe(50);
    });
  });

  it('does not start a hold when the hold key is typed into a text field', () => {
    const input = document.createElement('input');

    document.body.append(input);
    render(
      <HoldProgress {...holdProps} holdKey="e">
        Hold E to interact
      </HoldProgress>
    );

    input.focus();
    act(() => {
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'e', bubbles: true })
      );
    });
    advance(50);

    expect(progressValue()).toBe(0);
    input.remove();
  });
});

describe('HoldProgress under dropped ticks', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  /** The clock moves; only the ticks that actually fire arrive. */
  function stall(ms: number) {
    const faked = performance.now.bind(performance);
    let lag = 0;

    vi.spyOn(performance, 'now').mockImplementation(() => faked() + lag);
    lag = ms;
  }

  it('completes after the hold duration even when most ticks never fire', () => {
    const onComplete = vi.fn();

    render(
      <HoldProgress {...holdProps} onComplete={onComplete}>
        Hold
      </HoldProgress>
    );

    fireEvent.pointerDown(screen.getByRole('button'));
    stall(100);
    advance(10);

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('does not complete early when the ticks arrive on time', () => {
    const onComplete = vi.fn();

    render(
      <HoldProgress {...holdProps} onComplete={onComplete}>
        Hold
      </HoldProgress>
    );

    fireEvent.pointerDown(screen.getByRole('button'));
    advance(90);
    expect(onComplete).not.toHaveBeenCalled();

    advance(10);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('cancels the hold on Escape and never completes it', () => {
    const onComplete = vi.fn();
    const onCancel = vi.fn();
    render(
      <HoldProgress {...holdProps} onComplete={onComplete} onCancel={onCancel}>
        Hold E to interact
      </HoldProgress>
    );

    fireEvent.pointerDown(screen.getByRole('button'));
    advance(50);
    expect(progressValue()).toBeGreaterThan(0);

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(progressValue()).toBe(0);

    advance(500);

    expect(onComplete).not.toHaveBeenCalled();
    expect(progressValue()).toBe(0);
  });
});

/**
 * The platform's own menu, on a control that is press-and-hold by design.
 *
 * A held press on touch and a right press on desktop both ask for it, and it
 * arrives on top of a gesture already in flight, taking the pointer and the
 * release that would have finished it.
 */
describe('the platform menu', () => {
  it('cancels the context menu the hold would otherwise raise', () => {
    render(
      <HoldProgress
        ariaLabel="Charge"
        holdDurationMs={400}
        onComplete={vi.fn()}
      >
        Charge
      </HoldProgress>
    );
    const target = screen.getByRole('button');
    const menu = createEvent.contextMenu(target);

    fireEvent(target, menu);

    expect(menu.defaultPrevented).toBe(true);
  });
});
