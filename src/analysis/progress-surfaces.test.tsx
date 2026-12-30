import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MetricActionSection } from './metric-action-section.tsx';
import { OutputSection } from './output-section.tsx';
import { ProgressMeter } from './progress-meter.tsx';

describe('progress and output surfaces', () => {
  it('renders progress and output surfaces', () => {
    render(
      <>
        <ProgressMeter
          label="Runs"
          processed={25}
          total={100}
          unitLabel="samples"
          etaLabel="5s"
          ratio={0.25}
        />
        <OutputSection
          title="Output"
          metricItems={[{ label: 'Mean', value: '0.50' }]}
          sampleValues={[0.1, 0.2]}
          sampleFractionDigits={2}
          sampleEmptyMessage="None"
        />
        <MetricActionSection
          title="Single Stream"
          metrics={[{ label: 'Draw count', value: '12' }]}
          actions={[
            { label: 'Next value', onClick: () => undefined },
            { label: 'Reset stream', onClick: () => undefined },
          ]}
        />
      </>
    );

    expect(screen.getByText('Runs')).toBeInTheDocument();
    expect(screen.getByText('Mean')).toBeInTheDocument();
    expect(screen.getByText('Draw count')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Next value' })
    ).toBeInTheDocument();
    expect(
      screen.getByText((content) => content.includes('0.10'))
    ).toBeInTheDocument();
  });
});
