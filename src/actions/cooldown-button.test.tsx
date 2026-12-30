import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AudioCueProvider } from '../audio/audio-cue-provider.tsx';
import { CooldownButton } from './cooldown-button.tsx';

describe('CooldownButton', () => {
  it('renders the button with children', () => {
    render(<CooldownButton>Q</CooldownButton>);

    expect(screen.getByRole('button', { name: 'Q' })).toBeInTheDocument();
  });

  it('is disabled when on cooldown', () => {
    render(<CooldownButton cooldownPercent={50}>Q</CooldownButton>);

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('is enabled when cooldown is zero', () => {
    render(<CooldownButton cooldownPercent={0}>Q</CooldownButton>);

    expect(screen.getByRole('button')).toBeEnabled();
  });

  it('fires onClick when not on cooldown', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <CooldownButton onClick={onClick} cooldownPercent={0}>
        Q
      </CooldownButton>
    );

    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('emits a press cue for a permitted activation', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();

    render(
      <AudioCueProvider onCue={onCue}>
        <CooldownButton>Launch</CooldownButton>
      </AudioCueProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Launch' }));

    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.press', channel: 'ui' })
    );
  });

  it('does not emit a cue while cooling down', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();

    render(
      <AudioCueProvider onCue={onCue}>
        <CooldownButton cooldownPercent={50}>Launch</CooldownButton>
      </AudioCueProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Launch' }));

    expect(onCue).not.toHaveBeenCalled();
  });

  it('does not emit a cue while cooling down with disabled={false}', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();
    const onClick = vi.fn();

    render(
      <AudioCueProvider onCue={onCue}>
        <CooldownButton cooldownPercent={50} disabled={false} onClick={onClick}>
          Launch
        </CooldownButton>
      </AudioCueProvider>
    );

    const button = screen.getByRole('button', { name: 'Launch' });
    // `props.disabled ?? onCooldown` takes the explicit `false`, so the DOM
    // lets this press through - the previous test's silence is the attribute,
    // not the cue.
    expect(button).toBeEnabled();
    await user.click(button);

    expect(onCue).not.toHaveBeenCalled();
    // The callback is unchanged; only the sound waits for a permitted press.
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('emits a press cue for a keyboard activation', async () => {
    const user = userEvent.setup();
    const onCue = vi.fn();

    render(
      <AudioCueProvider onCue={onCue}>
        <CooldownButton>Launch</CooldownButton>
      </AudioCueProvider>
    );

    screen.getByRole('button', { name: 'Launch' }).focus();
    await user.keyboard('{Enter}');

    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.press', channel: 'ui' })
    );
  });

  it('shows the overlay when on cooldown', () => {
    const { container } = render(
      <CooldownButton cooldownPercent={75}>Q</CooldownButton>
    );

    expect(
      container.querySelector('.kglab-cooldown-overlay')
    ).toBeInTheDocument();
  });

  it('hides the overlay when cooldown is zero', () => {
    const { container } = render(
      <CooldownButton cooldownPercent={0}>Q</CooldownButton>
    );

    expect(
      container.querySelector('.kglab-cooldown-overlay')
    ).not.toBeInTheDocument();
  });

  it('applies the ariaLabel', () => {
    render(
      <CooldownButton ariaLabel="Cast fireball">
        <span>🔥</span>
      </CooldownButton>
    );

    expect(
      screen.getByRole('button', { name: 'Cast fireball' })
    ).toBeInTheDocument();
  });

  it('passes through className', () => {
    render(<CooldownButton className="slot-1">Q</CooldownButton>);

    expect(screen.getByRole('button')).toHaveClass('slot-1');
  });

  it('clamps cooldown percent to valid range', () => {
    const { container } = render(
      <CooldownButton cooldownPercent={150}>Q</CooldownButton>
    );

    expect(
      container.querySelector('.kglab-cooldown-overlay')
    ).toBeInTheDocument();
  });

  it('produces a valid clip-path at 70 percent', () => {
    const { container } = render(
      <CooldownButton cooldownPercent={70}>Q</CooldownButton>
    );

    const overlay = container.querySelector('.kglab-cooldown-overlay');
    const clipPath = overlay?.getAttribute('style') ?? '';
    expect(clipPath).toContain('0% 100%');
  });

  it('applies the variant class', () => {
    render(<CooldownButton variant="danger">Q</CooldownButton>);

    expect(screen.getByRole('button')).toHaveClass(
      'kglab-cooldown-button--danger'
    );
  });

  it('omits variant class when no variant is set', () => {
    render(<CooldownButton>Q</CooldownButton>);

    const button = screen.getByRole('button');
    expect(button.className).not.toContain('kglab-cooldown-button--danger');
  });

  it('applies ready class when cooldown is zero and not disabled', () => {
    render(<CooldownButton cooldownPercent={0}>Q</CooldownButton>);

    expect(screen.getByRole('button')).toHaveClass(
      'kglab-cooldown-button--ready'
    );
  });

  it('does not apply ready class when on cooldown', () => {
    render(<CooldownButton cooldownPercent={50}>Q</CooldownButton>);

    expect(screen.getByRole('button')).not.toHaveClass(
      'kglab-cooldown-button--ready'
    );
  });

  it('respects explicit ready=false override', () => {
    render(
      <CooldownButton cooldownPercent={0} ready={false}>
        Q
      </CooldownButton>
    );

    expect(screen.getByRole('button')).not.toHaveClass(
      'kglab-cooldown-button--ready'
    );
  });

  it('renders readyIcon as back face when provided', () => {
    const { container } = render(
      <CooldownButton readyIcon="⚡">Q</CooldownButton>
    );

    expect(container.querySelector('.kglab-cooldown-back')).toHaveTextContent(
      '⚡'
    );
  });

  it('applies flip class when transitioning from cooldown to ready', async () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <CooldownButton cooldownPercent={50} readyIcon="⚡">
        Q
      </CooldownButton>
    );

    rerender(
      <CooldownButton cooldownPercent={0} readyIcon="⚡">
        Q
      </CooldownButton>
    );

    expect(screen.getByRole('button')).toHaveClass(
      'kglab-cooldown-button--flip'
    );
    await act(() => vi.advanceTimersByTime(900));
    expect(screen.getByRole('button')).not.toHaveClass(
      'kglab-cooldown-button--flip'
    );
    vi.useRealTimers();
  });

  it('does not flip without readyIcon', () => {
    const { rerender } = render(
      <CooldownButton cooldownPercent={50}>Q</CooldownButton>
    );

    rerender(<CooldownButton cooldownPercent={0}>Q</CooldownButton>);

    expect(screen.getByRole('button')).not.toHaveClass(
      'kglab-cooldown-button--flip'
    );
  });

  it('does not replay the ready flourish on a render that changed nothing', () => {
    // `readyIcon` is a ReactNode, so an inline element is a new identity every
    // render. The flourish belongs to the cooldown ending, not to the parent
    // repainting around it.
    vi.useFakeTimers();

    try {
      const view = (nonce: number, cooldownPercent: number) => (
        <CooldownButton
          cooldownPercent={cooldownPercent}
          readyIcon={<span>{'*'}</span>}
        >
          {`Q${nonce}`}
        </CooldownButton>
      );

      const { container, rerender } = render(view(0, 50));
      const isFlipping = () =>
        container.querySelector('.kglab-cooldown-button--flip') !== null;

      act(() => {
        rerender(view(1, 0));
      });
      expect(isFlipping()).toBe(true);

      act(() => {
        vi.advanceTimersByTime(900);
      });
      expect(isFlipping()).toBe(false);

      for (let nonce = 2; nonce < 6; nonce += 1) {
        act(() => {
          rerender(view(nonce, 0));
        });
        expect(isFlipping()).toBe(false);
      }
    } finally {
      vi.useRealTimers();
    }
  });

  it('flourishes again on the next real cooldown, having remembered the edge', () => {
    // The other half of the same defect: an edge memory written only on the
    // path the edge did not take is stuck on the value that fires, so proving
    // it is unstuck means proving a *second* edge still works.
    vi.useFakeTimers();

    try {
      const view = (cooldownPercent: number) => (
        <CooldownButton
          cooldownPercent={cooldownPercent}
          readyIcon={<span>{'*'}</span>}
        >
          Q
        </CooldownButton>
      );

      const { container, rerender } = render(view(50));
      const isFlipping = () =>
        container.querySelector('.kglab-cooldown-button--flip') !== null;

      act(() => {
        rerender(view(0));
      });
      expect(isFlipping()).toBe(true);
      act(() => {
        vi.advanceTimersByTime(900);
      });

      act(() => {
        rerender(view(80));
      });
      expect(isFlipping()).toBe(false);

      act(() => {
        rerender(view(0));
      });
      expect(isFlipping()).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not flourish when the icon appears while already ready', () => {
    // `hasReadyIcon` is the other thing this effect depends on, so the icon
    // arriving is the one way to re-run it without the cooldown having moved.
    // Nothing crossed, so nothing should flourish.
    vi.useFakeTimers();

    try {
      const view = (cooldownPercent: number, withIcon: boolean) => (
        <CooldownButton
          cooldownPercent={cooldownPercent}
          {...(withIcon ? { readyIcon: <span>{'*'}</span> } : {})}
        >
          Q
        </CooldownButton>
      );

      const { container, rerender } = render(view(50, true));
      const isFlipping = () =>
        container.querySelector('.kglab-cooldown-button--flip') !== null;

      act(() => {
        rerender(view(0, true));
      });
      expect(isFlipping()).toBe(true);
      act(() => {
        vi.advanceTimersByTime(900);
      });

      // The cooldown has been over for a while. Taking the icon away and giving
      // it back is not an ability coming off cooldown.
      act(() => {
        rerender(view(0, false));
      });
      act(() => {
        rerender(view(0, true));
      });

      expect(isFlipping()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not flourish without a ready icon to flourish with', () => {
    vi.useFakeTimers();

    try {
      const { container, rerender } = render(
        <CooldownButton cooldownPercent={50}>Q</CooldownButton>
      );

      act(() => {
        rerender(<CooldownButton cooldownPercent={0}>Q</CooldownButton>);
      });

      expect(
        container.querySelector('.kglab-cooldown-button--flip')
      ).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it.each([
    ['below the first corner', 10],
    ['past the first corner', 20],
    ['past the second corner', 50],
    ['past the third corner', 70],
    ['past the final corner', 95],
  ])('builds a sweep clip path %s', (_label, cooldownPercent) => {
    const { container } = render(
      <CooldownButton cooldownPercent={cooldownPercent}>Q</CooldownButton>
    );

    const overlay = container.querySelector<HTMLElement>(
      '.kglab-cooldown-overlay'
    );

    expect(overlay?.style.clipPath).toMatch(/^polygon\(/u);
  });
});
