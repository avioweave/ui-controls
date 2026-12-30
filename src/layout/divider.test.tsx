import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Divider } from './divider.tsx';

describe('Divider', () => {
  it('renders a horizontal separator by default', () => {
    render(<Divider />);

    const hr = screen.getByRole('separator');
    expect(hr).toHaveAttribute('aria-orientation', 'horizontal');
    expect(hr).toHaveClass('kglab-divider');
  });

  it('renders a vertical separator', () => {
    render(<Divider orientation="vertical" />);

    const hr = screen.getByRole('separator');
    expect(hr).toHaveAttribute('aria-orientation', 'vertical');
    expect(hr).toHaveClass('kglab-divider-vertical');
  });

  it('renders a labeled divider', () => {
    render(<Divider label="or" />);

    const separator = screen.getByRole('separator');
    expect(separator).toHaveClass('kglab-divider-labeled');
    expect(screen.getByText('or')).toBeInTheDocument();
  });
});
