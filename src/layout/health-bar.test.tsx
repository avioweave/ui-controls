import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HealthBar } from './health-bar.tsx';

afterEach(() => {
  vi.useRealTimers();
});

describe('HealthBar', () => {
  it('renders as a progressbar with current and max values', () => {
    render(<HealthBar current={75} max={100} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '75');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-label', 'Health');
  });

  it('shows the value label by default', () => {
    render(<HealthBar current={50} max={100} />);

    expect(screen.getByText('50 / 100')).toBeInTheDocument();
  });

  it('hides the value label when showValue is false', () => {
    render(<HealthBar current={50} max={100} showValue={false} />);

    expect(screen.queryByText('50 / 100')).toBeNull();
  });

  it('accepts a custom label', () => {
    render(<HealthBar current={50} max={100} label="Mana" />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-label',
      'Mana'
    );
  });

  it('applies healthy variant when above 50%', () => {
    const { container } = render(<HealthBar current={80} max={100} />);

    expect(
      container.querySelector('.kglab-health-bar-healthy')
    ).toBeInTheDocument();
  });

  it('applies low variant between 25% and 50%', () => {
    const { container } = render(<HealthBar current={40} max={100} />);

    expect(
      container.querySelector('.kglab-health-bar-low')
    ).toBeInTheDocument();
  });

  it('applies critical variant at or below 25%', () => {
    const { container } = render(<HealthBar current={20} max={100} />);

    expect(
      container.querySelector('.kglab-health-bar-critical')
    ).toBeInTheDocument();
  });

  it('clamps current to 0 when negative', () => {
    render(<HealthBar current={-10} max={100} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0'
    );
  });

  it('clamps current to max when exceeding', () => {
    render(<HealthBar current={150} max={100} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '100'
    );
  });

  it('handles zero max without dividing by zero', () => {
    render(<HealthBar current={0} max={0} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '1');
  });

  it('flashes damage when current drops', () => {
    const { container, rerender } = render(
      <HealthBar current={80} max={100} />
    );

    rerender(<HealthBar current={40} max={100} />);

    expect(
      container.querySelector('.kglab-health-bar-flash-damage')
    ).toBeInTheDocument();
  });

  it('flashes heal when current rises', () => {
    const { container, rerender } = render(
      <HealthBar current={40} max={100} />
    );

    rerender(<HealthBar current={80} max={100} />);

    expect(
      container.querySelector('.kglab-health-bar-flash-heal')
    ).toBeInTheDocument();
  });

  it('holds the flash until the animation window elapses', () => {
    vi.useFakeTimers();

    const { container, rerender } = render(
      <HealthBar current={80} max={100} />
    );
    rerender(<HealthBar current={40} max={100} />);

    act(() => {
      vi.advanceTimersByTime(399);
    });
    expect(
      container.querySelector('.kglab-health-bar-flash-damage')
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(
      container.querySelector('.kglab-health-bar-flash-damage')
    ).toBeNull();
  });

  it('leaves the flash unset when current does not move', () => {
    const { container, rerender } = render(
      <HealthBar current={50} max={100} />
    );

    rerender(<HealthBar current={50} max={100} label="Shield" />);

    expect(
      container.querySelector('[class*="kglab-health-bar-flash"]')
    ).toBeNull();
  });

  it('passes through className', () => {
    const { container } = render(
      <HealthBar current={50} max={100} className="custom" />
    );

    expect(
      container.querySelector('.kglab-health-bar.custom')
    ).toBeInTheDocument();
  });

  it('does not draw a full bar for a value it cannot read', () => {
    const { container } = render(<HealthBar current={NaN} max={100} />);

    const bar = screen.getByRole('progressbar');
    const fill = container.querySelector('.kglab-health-bar-fill');

    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(fill).toHaveStyle({ width: '0%' });
  });

  it('survives a max it cannot read', () => {
    render(<HealthBar current={50} max={NaN} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuemax',
      '1'
    );
  });
});
