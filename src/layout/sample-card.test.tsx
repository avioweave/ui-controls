import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SampleCard, SampleGrid } from './sample-card.tsx';

describe('SampleCard', () => {
  it('renders cards inside a sample grid', () => {
    render(
      <SampleGrid>
        <SampleCard>One</SampleCard>
      </SampleGrid>
    );

    expect(
      screen.getByText('One').closest('.kglab-sample-card')
    ).toBeInTheDocument();
  });
});
