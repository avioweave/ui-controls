import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { XpBar } from './xp-bar.tsx';

describe('XpBar', () => {
  it('renders with the correct role and default label', () => {
    render(<XpBar current={50} max={100} level={3} />);

    expect(
      screen.getByRole('progressbar', { name: 'Experience' })
    ).toBeInTheDocument();
  });

  it('accepts a custom label', () => {
    render(<XpBar current={50} max={100} level={3} label="Skill XP" />);

    expect(
      screen.getByRole('progressbar', { name: 'Skill XP' })
    ).toBeInTheDocument();
  });

  it('displays the level', () => {
    render(<XpBar current={50} max={100} level={7} />);

    expect(screen.getByText('Lv. 7')).toBeInTheDocument();
  });

  it('accepts a custom level prefix', () => {
    render(<XpBar current={50} max={100} level={3} levelPrefix="Nv." />);

    expect(screen.getByText('Nv. 3')).toBeInTheDocument();
  });

  it('displays current and max values', () => {
    render(<XpBar current={42} max={200} level={1} />);

    expect(screen.getByText('42 / 200')).toBeInTheDocument();
  });

  it('sets ARIA value attributes', () => {
    render(<XpBar current={30} max={100} level={2} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '30');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  it('clamps current to the valid range', () => {
    render(<XpBar current={150} max={100} level={5} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
  });

  it('clamps negative current to zero', () => {
    render(<XpBar current={-10} max={100} level={1} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
  });

  it('handles zero max without error', () => {
    render(<XpBar current={0} max={0} level={1} />);

    expect(screen.getByText('0 / 0')).toBeInTheDocument();
  });

  it('applies the max fill class when full', () => {
    const { container } = render(<XpBar current={100} max={100} level={10} />);

    expect(
      container.querySelector('.kglab-xp-bar-fill-max')
    ).toBeInTheDocument();
  });

  it('does not apply max class when not full', () => {
    const { container } = render(<XpBar current={99} max={100} level={10} />);

    expect(
      container.querySelector('.kglab-xp-bar-fill-max')
    ).not.toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <XpBar current={50} max={100} level={1} className="custom-xp" />
    );

    expect(
      container.querySelector('.kglab-xp-bar.custom-xp')
    ).toBeInTheDocument();
  });

  describe('flash animations', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('applies gain flash when XP increases', () => {
      const { container, rerender } = render(
        <XpBar current={30} max={100} level={2} />
      );

      rerender(<XpBar current={50} max={100} level={2} />);

      expect(
        container.querySelector('.kglab-xp-bar-flash-gain')
      ).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(400);
      });

      expect(
        container.querySelector('.kglab-xp-bar-flash-gain')
      ).not.toBeInTheDocument();
    });

    it('applies level-up flash when level increases', () => {
      const { container, rerender } = render(
        <XpBar current={90} max={100} level={2} />
      );

      rerender(<XpBar current={10} max={100} level={3} />);

      expect(
        container.querySelector('.kglab-xp-bar-flash-level-up')
      ).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(600);
      });

      expect(
        container.querySelector('.kglab-xp-bar-flash-level-up')
      ).not.toBeInTheDocument();
    });

    it('does not flash on initial render', () => {
      const { container } = render(<XpBar current={50} max={100} level={2} />);

      expect(
        container.querySelector('.kglab-xp-bar-flash-gain')
      ).not.toBeInTheDocument();
      expect(
        container.querySelector('.kglab-xp-bar-flash-level-up')
      ).not.toBeInTheDocument();
    });
  });

  it('does not draw a full bar for a value it cannot read', () => {
    const { container } = render(<XpBar current={NaN} max={100} level={3} />);

    const bar = screen.getByRole('progressbar');
    const fill = container.querySelector('.kglab-xp-bar-fill');

    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(fill).toHaveStyle({ width: '0%' });
  });
});
