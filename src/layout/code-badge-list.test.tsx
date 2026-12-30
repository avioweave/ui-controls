import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CardGrid } from './card-grid.tsx';
import { CodeBadgeList } from './code-badge-list.tsx';

describe('CodeBadgeList and CardGrid', () => {
  it('renders badge lists and bare card grids', () => {
    render(
      <>
        <CodeBadgeList items={['hashSeed', 'nextRandom']} />
        <CardGrid>
          <article>One</article>
          <article>Two</article>
        </CardGrid>
      </>
    );

    expect(screen.getByText('hashSeed')).toBeInTheDocument();
    expect(
      screen.getByText('One').closest('.kglab-card-grid')
    ).toBeInTheDocument();
  });
});
