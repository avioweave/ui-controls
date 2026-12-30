import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SeedSampleProgressSection } from './seed-sample-progress-section.tsx';

const progress = {
  label: 'Sampling',
  processed: 1,
  total: 2,
  unitLabel: 'samples',
  etaLabel: 'soon',
  ratio: 0.5,
};

describe('SeedSampleProgressSection', () => {
  it('renders seed and sample-count controls beside the progress meter', () => {
    render(
      <SeedSampleProgressSection
        title="Run"
        seed={1337}
        setSeed={vi.fn()}
        sampleCount={4096}
        setSampleCount={vi.fn()}
        sampleCountHint="Up to 16,384."
        sampleCountMax={16384}
        progress={progress}
      />
    );

    expect(screen.getByText('Run')).toBeInTheDocument();
    expect(screen.getAllByRole('spinbutton')).toHaveLength(2);
    expect(screen.getByText('Up to 16,384.')).toBeInTheDocument();
    expect(screen.getByText('Sampling')).toBeInTheDocument();
  });

  it('renders extra fields when supplied', () => {
    render(
      <SeedSampleProgressSection
        title="Run"
        seed={1}
        setSeed={vi.fn()}
        sampleCount={2}
        setSampleCount={vi.fn()}
        sampleCountHint="hint"
        sampleCountMax={10}
        progress={progress}
        extraFields={<span>Extra field</span>}
      />
    );

    expect(screen.getByText('Extra field')).toBeInTheDocument();
  });
});
