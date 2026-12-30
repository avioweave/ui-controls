import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SeedSampleAnalysisRouteWorkbench } from './seed-sample-analysis-route-workbench.tsx';

const options = [{ id: 'distribution', label: 'Distribution' }] as const;

describe('SeedSampleAnalysisRouteWorkbench', () => {
  it('takes its title and description from the active option', () => {
    render(
      <SeedSampleAnalysisRouteWorkbench
        activeId="distribution"
        onSelect={vi.fn()}
        options={options}
        activeOption={{
          id: 'distribution',
          label: 'Distribution',
          description: 'Checks the spread.',
        }}
        seed={1337}
        setSeed={vi.fn()}
        sampleCount={4096}
        setSampleCount={vi.fn()}
        sampleCountHint="Up to 16,384."
        sampleCountMax={16384}
        progress={{
          label: 'Sampling',
          processed: 1,
          total: 2,
          unitLabel: 'samples',
          etaLabel: 'soon',
          ratio: 0.5,
        }}
        chart={<span>Chart body</span>}
        metrics={[{ label: 'Mean', value: '0.5' }]}
        assessments={[{ summary: 'Balanced', target: '~0.5', tone: 'good' }]}
        assessmentIdPrefix="route"
      />
    );

    expect(screen.getByText('Checks the spread.')).toBeInTheDocument();
    expect(screen.getByText('Chart body')).toBeInTheDocument();
  });
});
