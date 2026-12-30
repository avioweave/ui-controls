import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoadingSpinner } from './loading-spinner.tsx';

describe('LoadingSpinner', () => {
  it('renders with a default "Loading" label for screen readers', () => {
    render(<LoadingSpinner />);

    const spinner = screen.getByRole('status');
    expect(spinner).toHaveAttribute('aria-label', 'Loading');
    expect(spinner).toHaveClass('kglab-spinner', 'kglab-spinner-md');
  });

  it('accepts a custom label', () => {
    render(<LoadingSpinner label="Generating terrain" />);

    expect(screen.getByRole('status')).toHaveAttribute(
      'aria-label',
      'Generating terrain'
    );
  });

  it('supports sm, md, and lg sizes', () => {
    const { rerender } = render(<LoadingSpinner size="sm" />);
    expect(screen.getByRole('status')).toHaveClass('kglab-spinner-sm');

    rerender(<LoadingSpinner size="lg" />);
    expect(screen.getByRole('status')).toHaveClass('kglab-spinner-lg');
  });

  it('passes through className', () => {
    render(<LoadingSpinner className="extra" />);
    expect(screen.getByRole('status')).toHaveClass('extra');
  });

  it('applies variant class', () => {
    render(<LoadingSpinner variant="success" />);
    expect(screen.getByRole('status')).toHaveClass('kglab-spinner-success');
  });

  it('does not add variant class for default accent', () => {
    render(<LoadingSpinner variant="accent" />);
    const spinner = screen.getByRole('status');
    expect(spinner).not.toHaveClass('kglab-spinner-accent');
  });

  it('omits variant class when no variant given', () => {
    render(<LoadingSpinner />);
    const spinner = screen.getByRole('status');
    expect(spinner.className).not.toMatch(
      /kglab-spinner-(primary|success|warning|danger|info)/
    );
  });
});
