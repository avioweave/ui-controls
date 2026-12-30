import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MetricSection } from './metric-section.tsx';

describe('MetricSection', () => {
  it('renders a titled metric grid with optional copy', () => {
    render(
      <MetricSection
        title="Results"
        metrics={[{ label: 'Count', value: '4' }]}
        copy="Measured over one run."
      />
    );

    expect(screen.getByText('Results')).toBeInTheDocument();
    expect(screen.getByText('Count')).toBeInTheDocument();
    expect(screen.getByText('Measured over one run.')).toBeInTheDocument();
  });
});

describe('MetricSection optional props', () => {
  it('forwards every optional slot, class name, and style', () => {
    const { container } = render(
      <MetricSection
        title="Results"
        metrics={[{ label: 'Count', value: '4' }]}
        titleElement="strong"
        metricsClassName="kglab-metric-grid"
        metricsStyle={{ gap: '1rem' }}
        beforeMetrics={<p>Before metrics</p>}
        afterMetrics={<p>After metrics</p>}
        actions={<button type="button">Resample</button>}
        className="metric-section"
        style={{ margin: '3px' }}
      />
    );

    expect(screen.getByText('Before metrics')).toBeInTheDocument();
    expect(screen.getByText('After metrics')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Resample' })
    ).toBeInTheDocument();
    expect(screen.getByText('Results').tagName).toBe('STRONG');
    expect(container.querySelector('.metric-section')).toHaveStyle({
      margin: '3px',
    });
    expect(container.querySelector('.kglab-metric-grid')).toHaveStyle({
      gap: '1rem',
    });
  });
});
