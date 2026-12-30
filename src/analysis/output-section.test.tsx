import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OutputSection } from './output-section.tsx';

describe('OutputSection', () => {
  it('renders metric items and sample values', () => {
    render(
      <OutputSection
        title="Results"
        metricItems={[{ label: 'Collisions', value: '0' }]}
        sampleValues={[0.25, 0.5]}
        sampleFractionDigits={2}
        sampleEmptyMessage="No samples yet."
      />
    );

    expect(screen.getByText('Results')).toBeInTheDocument();
    expect(screen.getByText('Collisions')).toBeInTheDocument();
    expect(screen.getByText(/0\.25/)).toBeInTheDocument();
  });

  it('renders custom metrics content and a footer', () => {
    render(
      <OutputSection
        title="Results"
        metrics={<span>Custom metrics</span>}
        footer={<span>Footer body</span>}
      />
    );

    expect(screen.getByText('Custom metrics')).toBeInTheDocument();
    expect(screen.getByText('Footer body')).toBeInTheDocument();
  });
});

describe('OutputSection metric and sample variants', () => {
  it('renders a prebuilt metrics node ahead of the item list', () => {
    render(
      <OutputSection
        title="Outputs"
        metrics={<p>Prebuilt metrics</p>}
        metricItems={[{ label: 'Count', value: '4' }]}
        footer={<p>Footer</p>}
      />
    );

    expect(screen.getByText('Prebuilt metrics')).toBeInTheDocument();
    expect(screen.queryByText('Count')).not.toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('builds a metric list with its own class name and style', () => {
    const { container } = render(
      <OutputSection
        title="Outputs"
        metricItems={[{ label: 'Count', value: '4' }]}
        metricsClassName="kglab-metric-grid"
        metricsStyle={{ gap: '1rem' }}
      />
    );

    expect(screen.getByText('Count')).toBeInTheDocument();
    expect(container.querySelector('.kglab-metric-grid')).toHaveStyle({
      gap: '1rem',
    });
  });

  it('renders samples only when values, digits, and an empty message are all supplied', () => {
    const { rerender } = render(<OutputSection title="Outputs" />);

    expect(screen.queryByText('No samples yet')).not.toBeInTheDocument();

    rerender(<OutputSection title="Outputs" sampleValues={[]} />);

    expect(screen.queryByText('No samples yet')).not.toBeInTheDocument();

    rerender(
      <OutputSection
        title="Outputs"
        sampleValues={[]}
        sampleFractionDigits={2}
      />
    );

    expect(screen.queryByText('No samples yet')).not.toBeInTheDocument();

    rerender(
      <OutputSection
        title="Outputs"
        sampleValues={[]}
        sampleFractionDigits={2}
        sampleEmptyMessage="No samples yet"
      />
    );

    expect(screen.getByText('No samples yet')).toBeInTheDocument();

    rerender(
      <OutputSection
        title="Outputs"
        sampleValues={[0.5]}
        sampleFractionDigits={2}
        sampleEmptyMessage="No samples yet"
      />
    );

    expect(screen.getByText('0.50')).toBeInTheDocument();
  });
});
