import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './empty-state.tsx';

describe('EmptyState', () => {
  it('renders title', () => {
    render(<EmptyState title="No items found" />);

    expect(screen.getByText('No items found')).toBeInTheDocument();
  });

  it('renders icon as decorative', () => {
    const { container } = render(<EmptyState title="Empty" icon="📦" />);

    const icon = container.querySelector('.kglab-empty-state-icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveTextContent('📦');
  });

  it('renders description when provided', () => {
    render(
      <EmptyState title="No results" description="Try a different search" />
    );

    expect(screen.getByText('Try a different search')).toBeInTheDocument();
  });

  it('omits description element when not provided', () => {
    const { container } = render(<EmptyState title="Empty" />);

    expect(
      container.querySelector('.kglab-empty-state-description')
    ).not.toBeInTheDocument();
  });

  it('omits icon element when not provided', () => {
    const { container } = render(<EmptyState title="Empty" />);

    expect(
      container.querySelector('.kglab-empty-state-icon')
    ).not.toBeInTheDocument();
  });

  it('renders action slot via children', () => {
    render(
      <EmptyState title="No data">
        <button>Refresh</button>
      </EmptyState>
    );

    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument();
  });

  it('omits action element when no children', () => {
    const { container } = render(<EmptyState title="Empty" />);

    expect(
      container.querySelector('.kglab-empty-state-action')
    ).not.toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <EmptyState title="Empty" className="custom" />
    );

    expect(container.firstChild).toHaveClass('kglab-empty-state', 'custom');
  });
});
