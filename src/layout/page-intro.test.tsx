import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageIntro } from './page-intro.tsx';

describe('PageIntro', () => {
  it('renders the page title, summary, utility, and function badges', () => {
    render(
      <PageIntro
        title="PRNG"
        summary="Sequence quality checks."
        utility="Verifies deterministic generators."
        functions={['nextFloat', 'nextInt']}
      />
    );

    expect(screen.getByText('PRNG')).toBeInTheDocument();
    expect(screen.getByText('Sequence quality checks.')).toBeInTheDocument();
    expect(
      screen.getByText('Verifies deterministic generators.')
    ).toBeInTheDocument();
    expect(screen.getByText('nextFloat')).toBeInTheDocument();
    expect(screen.getByText('nextInt')).toBeInTheDocument();
  });
});
