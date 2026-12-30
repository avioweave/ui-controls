import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CountdownTimer } from './countdown-timer.tsx';

describe('CountdownTimer', () => {
  // Restore real timers even when an assertion throws, so a failure
  // cannot cascade into every later test in this file.
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders mm:ss format by default for short durations', () => {
    render(<CountdownTimer seconds={90} running={false} />);

    const timer = screen.getByRole('timer');
    expect(timer).toHaveTextContent('01:30');
  });

  it('renders hh:mm:ss when hours are present', () => {
    render(<CountdownTimer seconds={3661} running={false} />);

    const timer = screen.getByRole('timer');
    expect(timer).toHaveTextContent('01:01:01');
  });

  it('forces mm:ss format when specified', () => {
    render(<CountdownTimer seconds={3661} running={false} format="mm:ss" />);

    const timer = screen.getByRole('timer');
    expect(timer).toHaveTextContent('01:01');
  });

  it('forces hh:mm:ss format when specified', () => {
    render(<CountdownTimer seconds={90} running={false} format="hh:mm:ss" />);

    const timer = screen.getByRole('timer');
    expect(timer).toHaveTextContent('00:01:30');
  });

  it('counts down when running', () => {
    vi.useFakeTimers();

    render(<CountdownTimer seconds={5} />);

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    const timer = screen.getByRole('timer');
    expect(timer).toHaveTextContent('00:03');
  });

  it('does not count down when not running', () => {
    vi.useFakeTimers();

    render(<CountdownTimer seconds={10} running={false} />);

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.getByRole('timer')).toHaveTextContent('00:10');
  });

  it('calls onExpire when reaching zero', () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();

    render(<CountdownTimer seconds={2} onExpire={onExpire} />);

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(onExpire).toHaveBeenCalledOnce();
  });

  it('calls onTick each second with remaining time', () => {
    vi.useFakeTimers();
    const onTick = vi.fn<(second: number) => void>();

    render(<CountdownTimer seconds={3} onTick={onTick} />);

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(onTick).toHaveBeenCalledTimes(2);
    expect(onTick).toHaveBeenNthCalledWith(1, 2);
    expect(onTick).toHaveBeenNthCalledWith(2, 1);
  });

  it('stops at zero and does not go negative', () => {
    vi.useFakeTimers();

    render(<CountdownTimer seconds={1} />);

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.getByRole('timer')).toHaveTextContent('00:00');
  });

  it('applies expired class at zero', () => {
    render(<CountdownTimer seconds={0} running={false} />);

    expect(screen.getByRole('timer')).toHaveClass('kglab-countdown-expired');
  });

  it('applies warning class near expiry', () => {
    render(
      <CountdownTimer seconds={5} running={false} warningThreshold={10} />
    );

    expect(screen.getByRole('timer')).toHaveClass('kglab-countdown-warning');
  });

  it('does not apply warning class above threshold', () => {
    render(
      <CountdownTimer seconds={15} running={false} warningThreshold={10} />
    );

    const timer = screen.getByRole('timer');
    expect(timer).not.toHaveClass('kglab-countdown-warning');
    expect(timer).not.toHaveClass('kglab-countdown-expired');
  });

  it('provides an accessible label', () => {
    render(<CountdownTimer seconds={45} running={false} />);

    expect(screen.getByLabelText('45 seconds remaining')).toBeInTheDocument();
  });

  it('accepts a static aria-label', () => {
    render(
      <CountdownTimer seconds={30} running={false} ariaLabel="Temps restant" />
    );

    expect(screen.getByLabelText('Temps restant')).toBeInTheDocument();
  });

  it('accepts a function aria-label', () => {
    render(
      <CountdownTimer
        seconds={30}
        running={false}
        ariaLabel={(s) => `${s} Sekunden verbleibend`}
      />
    );

    expect(
      screen.getByLabelText('30 Sekunden verbleibend')
    ).toBeInTheDocument();
  });

  it('passes through className', () => {
    render(<CountdownTimer seconds={10} running={false} className="custom" />);

    expect(screen.getByRole('timer')).toHaveClass('custom');
  });

  it('leaves a timer silent rather than announcing every second', () => {
    render(<CountdownTimer seconds={30} running={false} />);

    const timer = screen.getByRole('timer');
    expect(timer).not.toHaveAttribute('aria-live');
    expect(timer).toHaveAttribute('aria-atomic', 'true');
    expect(timer).toHaveAttribute('aria-label', '30 seconds remaining');
  });

  describe('announcements', () => {
    const announcement = () =>
      screen.getByRole('timer').querySelector('.kglab-announce');

    it('says nothing while the countdown is only counting', () => {
      render(
        <CountdownTimer seconds={30} running={false} warningThreshold={10} />
      );

      expect(announcement()).toHaveTextContent('');
    });

    it('says the threshold once, and says the same thing a second later', () => {
      vi.useFakeTimers();

      render(<CountdownTimer seconds={9} warningThreshold={10} />);

      expect(announcement()).toHaveTextContent('10 seconds remaining');

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      // The number under it moved and the announcement did not, which is what
      // keeps a live region from reading out a countdown second by second.
      expect(screen.getByRole('timer')).toHaveTextContent('00:08');
      expect(announcement()).toHaveTextContent('10 seconds remaining');
    });

    it('interrupts at zero and not before', () => {
      vi.useFakeTimers();

      render(<CountdownTimer seconds={1} warningThreshold={10} />);

      expect(announcement()).toHaveAttribute('aria-live', 'polite');

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(announcement()).toHaveTextContent('Time is up');
      expect(announcement()).toHaveAttribute('aria-live', 'assertive');
    });

    it('takes both texts from the caller', () => {
      render(
        <CountdownTimer
          seconds={5}
          running={false}
          warningThreshold={10}
          warningAnnouncement="Nearly out of time"
          expiredAnnouncement="Round over"
        />
      );

      expect(announcement()).toHaveTextContent('Nearly out of time');
    });

    it('takes the expired text from the caller', () => {
      render(
        <CountdownTimer
          seconds={0}
          running={false}
          expiredAnnouncement="Round over"
        />
      );

      expect(announcement()).toHaveTextContent('Round over');
    });
  });

  it('resets when seconds prop changes', () => {
    vi.useFakeTimers();

    const { rerender } = render(<CountdownTimer seconds={10} />);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByRole('timer')).toHaveTextContent('00:07');

    rerender(<CountdownTimer seconds={20} />);

    expect(screen.getByRole('timer')).toHaveTextContent('00:20');
  });

  it('calls onWarningStart once when entering warning threshold', () => {
    vi.useFakeTimers();
    const onWarningStart = vi.fn();

    render(
      <CountdownTimer
        seconds={12}
        warningThreshold={10}
        onWarningStart={onWarningStart}
      />
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(onWarningStart).toHaveBeenCalledOnce();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(onWarningStart).toHaveBeenCalledOnce();
  });

  it('calls onWarningTick each second during warning', () => {
    vi.useFakeTimers();
    const onWarningTick = vi.fn();

    render(
      <CountdownTimer
        seconds={12}
        warningThreshold={10}
        onWarningTick={onWarningTick}
      />
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onWarningTick).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onWarningTick).toHaveBeenCalledWith(10);

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(onWarningTick).toHaveBeenCalledTimes(6);
  });

  it('does not call onWarningTick after expiry', () => {
    vi.useFakeTimers();
    const onWarningTick = vi.fn();

    render(
      <CountdownTimer
        seconds={3}
        warningThreshold={10}
        onWarningTick={onWarningTick}
      />
    );

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(onWarningTick).toHaveBeenCalledTimes(2);
    expect(onWarningTick).toHaveBeenNthCalledWith(1, 2);
    expect(onWarningTick).toHaveBeenNthCalledWith(2, 1);
  });

  it('resets onWarningStart when seconds prop changes', () => {
    vi.useFakeTimers();
    const onWarningStart = vi.fn();

    const { rerender } = render(
      <CountdownTimer
        seconds={12}
        warningThreshold={10}
        onWarningStart={onWarningStart}
      />
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(onWarningStart).toHaveBeenCalledOnce();

    rerender(
      <CountdownTimer
        seconds={15}
        warningThreshold={10}
        onWarningStart={onWarningStart}
      />
    );

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(onWarningStart).toHaveBeenCalledTimes(2);
  });
});

describe('CountdownTimer under dropped ticks', () => {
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

  it('lands on the seconds the clock says, not on the ticks it received', () => {
    vi.useFakeTimers();

    render(<CountdownTimer seconds={10} />);

    stall(4000);
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByRole('timer')).toHaveTextContent('00:05');
  });

  it('reports every whole second a stall skipped, in order', () => {
    vi.useFakeTimers();
    const onTick = vi.fn<(second: number) => void>();

    render(<CountdownTimer seconds={10} onTick={onTick} />);

    // 3000ms of stall plus the tick's own second: four whole seconds went by
    // between two fires, and all four are reported rather than the one the
    // counter would have stepped.
    stall(3000);
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onTick.mock.calls.map(([second]) => second)).toEqual([9, 8, 7, 6]);
  });

  it('expires on the clock when the ticks stop arriving', () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();

    render(<CountdownTimer seconds={5} onExpire={onExpire} />);

    stall(9000);
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('timer')).toHaveTextContent('00:00');
  });
});

describe('CountdownTimer locale', () => {
  it('renders its digits in the locale it is given', () => {
    render(
      <CountdownTimer seconds={65} running={false} locale="ar-EG-u-nu-arab" />
    );

    expect(screen.getByText('\u0660\u0661')).toBeInTheDocument();
    expect(screen.getByText('\u0660\u0665')).toBeInTheDocument();
  });
});
