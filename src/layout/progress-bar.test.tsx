import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressBar } from './progress-bar.tsx';

describe('ProgressBar', () => {
  it('renders a progressbar with correct ARIA attributes', () => {
    render(<ProgressBar value={42} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '42');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  it('uses a custom max value', () => {
    render(<ProgressBar value={75} max={150} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuemax', '150');
  });

  it('clamps the fill width to 100%', () => {
    const { container } = render(<ProgressBar value={200} max={100} />);

    const fill = container.querySelector('.kglab-progress-bar-fill');
    expect(fill).toHaveStyle({ width: '100%' });
  });

  it('renders a label when provided', () => {
    render(<ProgressBar value={50} label="50 / 100 HP" />);

    expect(screen.getByText('50 / 100 HP')).toBeInTheDocument();
  });

  it('omits the label element when no label is provided', () => {
    const { container } = render(<ProgressBar value={50} />);

    expect(
      container.querySelector('.kglab-progress-bar-label')
    ).not.toBeInTheDocument();
  });

  it('applies the variant class', () => {
    render(<ProgressBar value={30} variant="danger" />);

    expect(screen.getByRole('progressbar')).toHaveClass(
      'kglab-progress-bar-danger'
    );
  });

  it('applies the primary variant class', () => {
    render(<ProgressBar value={60} variant="primary" />);

    expect(screen.getByRole('progressbar')).toHaveClass(
      'kglab-progress-bar-primary'
    );
  });

  it('applies the info variant class', () => {
    render(<ProgressBar value={45} variant="info" />);

    expect(screen.getByRole('progressbar')).toHaveClass(
      'kglab-progress-bar-info'
    );
  });

  it('applies the size class for non-default sizes', () => {
    render(<ProgressBar value={30} size="sm" />);

    expect(screen.getByRole('progressbar')).toHaveClass(
      'kglab-progress-bar-sm'
    );
  });

  it('does not add a size class for the default medium size', () => {
    render(<ProgressBar value={30} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).not.toHaveClass('kglab-progress-bar-sm');
    expect(bar).not.toHaveClass('kglab-progress-bar-lg');
  });

  it('passes through className', () => {
    render(<ProgressBar value={30} className="hp-bar" />);

    expect(screen.getByRole('progressbar')).toHaveClass('hp-bar');
  });

  it('handles zero max without dividing by zero', () => {
    const { container } = render(<ProgressBar value={50} max={0} />);

    const fill = container.querySelector('.kglab-progress-bar-fill');
    expect(fill).toHaveStyle({ width: '0%' });
  });

  it('sets aria-label when ariaLabel is provided', () => {
    render(<ProgressBar value={50} ariaLabel="Quest progress" />);

    expect(
      screen.getByRole('progressbar', { name: 'Quest progress' })
    ).toBeInTheDocument();
  });

  it('uses default aria-label when ariaLabel is not provided', () => {
    render(<ProgressBar value={50} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-label',
      'Progress'
    );
  });

  it('applies the secondary variant class', () => {
    render(<ProgressBar value={50} variant="secondary" />);

    expect(screen.getByRole('progressbar')).toHaveClass(
      'kglab-progress-bar-secondary'
    );
  });

  it('applies the neutral variant class', () => {
    render(<ProgressBar value={50} variant="neutral" />);

    expect(screen.getByRole('progressbar')).toHaveClass(
      'kglab-progress-bar-neutral'
    );
  });

  it('adds animated class when animated is true', () => {
    render(<ProgressBar value={50} animated />);

    expect(screen.getByRole('progressbar')).toHaveClass(
      'kglab-progress-bar-animated'
    );
  });

  it('adds indeterminate class and removes aria-valuenow', () => {
    render(<ProgressBar value={0} indeterminate />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveClass('kglab-progress-bar-indeterminate');
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).not.toHaveAttribute('aria-valuemax');
  });

  it('does not set inline width on the fill when indeterminate', () => {
    const { container } = render(<ProgressBar value={50} indeterminate />);

    const fill = container.querySelector('.kglab-progress-bar-fill');
    expect(fill).not.toHaveAttribute('style');
  });

  it('does not draw a full bar for a value it cannot read', () => {
    const { container } = render(<ProgressBar value={NaN} max={100} />);

    const bar = screen.getByRole('progressbar');
    const fill = container.querySelector('.kglab-progress-bar-fill');

    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(fill).toHaveStyle({ width: '0%' });
  });

  it('reports a value inside the range it advertises', () => {
    const { container } = render(<ProgressBar value={150} max={100} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '100'
    );
    expect(container.querySelector('.kglab-progress-bar-fill')).toHaveStyle({
      width: '100%',
    });
  });

  it('floors a value below the range it advertises', () => {
    const { container } = render(<ProgressBar value={-40} max={100} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0'
    );
    expect(container.querySelector('.kglab-progress-bar-fill')).toHaveStyle({
      width: '0%',
    });
  });
});
