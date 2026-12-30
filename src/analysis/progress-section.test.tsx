import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressSection } from './progress-section.tsx';

describe('ProgressSection', () => {
  it('renders a titled section wrapping fields and the progress meter', () => {
    render(
      <ProgressSection
        title="Run"
        fields={<span>Field body</span>}
        progress={{
          label: 'Sampling',
          processed: 1,
          total: 2,
          unitLabel: 'samples',
          etaLabel: 'soon',
          ratio: 0.5,
        }}
      />
    );

    expect(screen.getByText('Run')).toBeInTheDocument();
    expect(screen.getByText('Field body')).toBeInTheDocument();
    expect(screen.getByText('Sampling')).toBeInTheDocument();
  });
});
