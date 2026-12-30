import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FieldMetricPairLayout } from './field-metric-pair-layout.tsx';
import { MetricSampleCardGridLayout } from './metric-sample-card-grid-layout.tsx';

describe('composed metric layouts', () => {
  it('renders composed metric layouts', () => {
    render(
      <>
        <FieldMetricPairLayout
          fieldTitle="Inputs"
          fields={<input aria-label="Seed" type="number" value={1} readOnly />}
          metricsTitle="Outputs"
          metrics={[{ label: 'Value', value: '42' }]}
        />
        <MetricSampleCardGridLayout
          metrics={[{ label: 'Mode', value: 'Hash' }]}
          samples={[{ id: 'a', label: 'Alpha' }]}
          getSampleKey={(sample) => sample.id}
          renderSample={(sample) => <span>{sample.label}</span>}
        />
      </>
    );

    expect(screen.getByText('Inputs')).toBeInTheDocument();
    expect(screen.getByText('Outputs')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
  });
});
