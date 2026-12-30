import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SampleMapMetricSection } from './sample-map-metric-section.tsx';

describe('SampleMapMetricSection', () => {
  it('renders the titled section with metrics and the supplied map', () => {
    render(
      <SampleMapMetricSection
        title="Placement"
        metrics={[{ label: 'Points', value: '3' }]}
        map={<span>Map body</span>}
      />
    );

    expect(screen.getByText('Placement')).toBeInTheDocument();
    expect(screen.getByText('Points')).toBeInTheDocument();
    expect(screen.getByText('Map body')).toBeInTheDocument();
  });

  it('renders content before the map and after the metrics', () => {
    render(
      <SampleMapMetricSection
        title="Placement"
        beforeMap={<span>Before map</span>}
        afterMetrics={<span>After metrics</span>}
        map={<span>Map body</span>}
      />
    );

    expect(screen.getByText('Before map')).toBeInTheDocument();
    expect(screen.getByText('After metrics')).toBeInTheDocument();
  });
});

describe('SampleMapMetricSection optional props', () => {
  it('renders every optional slot, metric list, and class name', () => {
    const { container } = render(
      <SampleMapMetricSection
        title="Samples"
        titleElement="strong"
        beforeMap={<p>Before map</p>}
        metrics={[{ label: 'Points', value: '2' }]}
        metricsClassName="kglab-metric-grid"
        metricsStyle={{ gap: '1rem' }}
        afterMetrics={<p>After metrics</p>}
        map={<div>Map body</div>}
        className="sample-map-metric-section"
      />
    );

    expect(screen.getByText('Before map')).toBeInTheDocument();
    expect(screen.getByText('After metrics')).toBeInTheDocument();
    expect(screen.getByText('Samples').tagName).toBe('STRONG');
    expect(
      container.querySelector('.sample-map-metric-section')
    ).toBeInTheDocument();
    expect(container.querySelector('.kglab-metric-grid')).toHaveStyle({
      gap: '1rem',
    });
  });
});
