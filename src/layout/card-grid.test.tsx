import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CardGrid } from './card-grid.tsx';

describe('CardGrid', () => {
  it('wraps children in its package-scoped container', () => {
    render(
      <CardGrid>
        <span>Child</span>
      </CardGrid>
    );

    expect(
      screen.getByText('Child').closest('.kglab-card-grid')
    ).toBeInTheDocument();
  });

  it('keeps caller class names', () => {
    render(
      <CardGrid className="extra">
        <span>Child</span>
      </CardGrid>
    );

    const container = screen.getByText('Child').closest('.kglab-card-grid');
    expect(container).toHaveClass('extra');
  });
});
