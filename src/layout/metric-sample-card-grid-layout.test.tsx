import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MetricSampleCardGridLayout } from './metric-sample-card-grid-layout.tsx';

describe('MetricSampleCardGridLayout', () => {
  it('renders metrics beside a rendered sample grid', () => {
    render(
      <MetricSampleCardGridLayout
        metrics={[{ label: 'Collisions', value: '3' }]}
        samples={['alpha', 'beta']}
        getSampleKey={(sample) => sample}
        renderSample={(sample) => <span>{sample}</span>}
      />
    );

    expect(screen.getByText('Collisions')).toBeInTheDocument();
    // 'Samples' is also the default right-hand section title.
    expect(
      screen.getByRole('heading', { name: 'Samples' })
    ).toBeInTheDocument();
    expect(screen.getByText('alpha')).toBeInTheDocument();
    expect(screen.getByText('beta')).toBeInTheDocument();
  });

  it('accepts custom section titles', () => {
    render(
      <MetricSampleCardGridLayout
        metricsTitle="Run metrics"
        samplesTitle="Drawn samples"
        metrics={[{ label: 'Collisions', value: '1' }]}
        samples={['alpha']}
        getSampleKey={(sample) => sample}
        renderSample={(sample) => <span>{sample}</span>}
      />
    );

    expect(screen.getByText('Run metrics')).toBeInTheDocument();
    expect(screen.getByText('Drawn samples')).toBeInTheDocument();
  });
});

describe('MetricSampleCardGridLayout styling', () => {
  const samples = [{ id: 'a', label: 'Alpha' }];

  it('applies custom titles, class names, and styles', () => {
    const { container } = render(
      <MetricSampleCardGridLayout
        metricsTitle="Metrics"
        metrics={[{ label: 'Mode', value: 'Hash' }]}
        samplesTitle="Draws"
        samples={samples}
        getSampleKey={(sample) => sample.id}
        renderSample={(sample) => <span>{sample.label}</span>}
        className="grid-layout"
        style={{ margin: '3px' }}
        sampleGridClassName="kglab-sample-grid"
      />
    );

    expect(screen.getByText('Metrics')).toBeInTheDocument();
    expect(screen.getByText('Draws')).toBeInTheDocument();
    expect(container.querySelector('.grid-layout')).toHaveStyle({
      margin: '3px',
    });
    expect(container.querySelector('.kglab-sample-grid')).toBeInTheDocument();
  });
});
