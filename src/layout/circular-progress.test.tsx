import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CircularProgress } from './circular-progress.tsx';

describe('CircularProgress', () => {
  it('renders with role meter', () => {
    render(<CircularProgress value={50} label="HP" />);
    expect(screen.getByRole('meter', { name: 'HP' })).toBeInTheDocument();
  });

  it('sets aria-valuenow', () => {
    render(<CircularProgress value={75} label="MP" />);
    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuenow', '75');
  });

  it('sets aria-valuemin and aria-valuemax', () => {
    render(<CircularProgress value={30} max={200} label="XP" />);
    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(meter).toHaveAttribute('aria-valuemax', '200');
  });

  it('clamps value to 0', () => {
    render(<CircularProgress value={-10} label="Clamped" />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0');
  });

  it('clamps value to max', () => {
    render(<CircularProgress value={150} max={100} label="Over" />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '100');
  });

  it('defaults max to 100', () => {
    render(<CircularProgress value={50} label="Default max" />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuemax', '100');
  });

  it('renders center content', () => {
    render(
      <CircularProgress value={80} label="Mana" center={<span>80%</span>} />
    );
    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('does not render center when not provided', () => {
    const { container } = render(
      <CircularProgress value={50} label="No center" />
    );
    expect(
      container.querySelector('.kglab-circular-progress-center')
    ).not.toBeInTheDocument();
  });

  it('renders SVG with aria-hidden', () => {
    const { container } = render(
      <CircularProgress value={50} label="SVG test" />
    );
    expect(container.querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
  });

  it('renders track and fill circles', () => {
    const { container } = render(
      <CircularProgress value={50} label="Circles" />
    );
    const circles = container.querySelectorAll('circle');
    expect(circles).toHaveLength(2);
    expect(circles[0]).toHaveClass('kglab-circular-progress-track');
    expect(circles[1]).toHaveClass('kglab-circular-progress-fill');
  });

  it('applies variant class to fill circle', () => {
    const { container } = render(
      <CircularProgress value={50} variant="danger" label="Danger" />
    );
    const fill = container.querySelector('.kglab-circular-progress-fill');
    expect(fill).toHaveClass('kglab-circular-progress--danger');
  });

  it('defaults to primary variant', () => {
    const { container } = render(
      <CircularProgress value={50} label="Primary" />
    );
    const fill = container.querySelector('.kglab-circular-progress-fill');
    expect(fill).toHaveClass('kglab-circular-progress--primary');
  });

  it('applies sm size', () => {
    render(<CircularProgress value={50} size="sm" label="Small" />);
    const meter = screen.getByRole('meter');
    expect(meter).toHaveStyle({ width: '40px', height: '40px' });
  });

  it('applies md size by default', () => {
    render(<CircularProgress value={50} label="Medium" />);
    const meter = screen.getByRole('meter');
    expect(meter).toHaveStyle({ width: '56px', height: '56px' });
  });

  it('applies lg size', () => {
    render(<CircularProgress value={50} size="lg" label="Large" />);
    const meter = screen.getByRole('meter');
    expect(meter).toHaveStyle({ width: '80px', height: '80px' });
  });

  it('applies custom className', () => {
    const { container } = render(
      <CircularProgress value={50} label="Custom" className="my-gauge" />
    );
    expect(container.querySelector('.kglab-circular-progress')).toHaveClass(
      'my-gauge'
    );
  });

  it('handles zero max gracefully', () => {
    render(<CircularProgress value={0} max={0} label="Zero max" />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0');
  });

  it('renders all variant classes', () => {
    const variants = [
      'primary',
      'success',
      'warning',
      'danger',
      'info',
      'accent',
    ] as const;
    for (const variant of variants) {
      const { container, unmount } = render(
        <CircularProgress value={50} variant={variant} label={variant} />
      );
      expect(
        container.querySelector('.kglab-circular-progress-fill')
      ).toHaveClass(`kglab-circular-progress--${variant}`);
      unmount();
    }
  });

  it('reports zero for a value it cannot read', () => {
    render(<CircularProgress value={NaN} max={100} />);

    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0');
  });
});
