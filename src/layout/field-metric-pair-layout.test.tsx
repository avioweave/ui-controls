import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FieldMetricPairLayout } from './field-metric-pair-layout.tsx';

describe('FieldMetricPairLayout', () => {
  it('renders a titled field side and a titled metric side', () => {
    render(
      <FieldMetricPairLayout
        fieldTitle="Setup"
        fields={<span>Field body</span>}
        metricsTitle="Results"
        metrics={[{ label: 'Collisions', value: '0' }]}
      />
    );

    expect(screen.getByText('Setup')).toBeInTheDocument();
    expect(screen.getByText('Field body')).toBeInTheDocument();
    expect(screen.getByText('Results')).toBeInTheDocument();
    expect(screen.getByText('Collisions')).toBeInTheDocument();
  });

  it('renders the surrounding slots and action areas', () => {
    render(
      <FieldMetricPairLayout
        fieldTitle="Setup"
        fields={<span>Field body</span>}
        metricsTitle="Results"
        metrics={[{ label: 'Collisions', value: '0' }]}
        beforeFields={<span>Before fields</span>}
        afterFields={<span>After fields</span>}
        beforeMetrics={<span>Before metrics</span>}
        afterMetrics={<span>After metrics</span>}
        fieldActions={<button type="button">Field action</button>}
        metricActions={<button type="button">Metric action</button>}
      />
    );

    expect(screen.getByText('Before fields')).toBeInTheDocument();
    expect(screen.getByText('After metrics')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Field action' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Metric action' })
    ).toBeInTheDocument();
  });
});

describe('FieldMetricPairLayout optional props', () => {
  it('forwards every optional slot, class name, and style', () => {
    const { container } = render(
      <FieldMetricPairLayout
        fieldTitle="Inputs"
        fields={<input aria-label="Seed" readOnly value="1" />}
        metricsTitle="Outputs"
        metrics={[{ label: 'Value', value: '42' }]}
        fieldTitleElement="strong"
        metricTitleElement="strong"
        beforeFields={<p>Before fields</p>}
        afterFields={<p>After fields</p>}
        beforeMetrics={<p>Before metrics</p>}
        afterMetrics={<p>After metrics</p>}
        fieldActions={<button type="button">Field action</button>}
        metricActions={<button type="button">Metric action</button>}
        fieldClassName="field-panel"
        metricClassName="metric-panel"
        metricsClassName="kglab-metric-grid"
        metricsStyle={{ gap: '1rem' }}
        className="pair-layout"
        style={{ margin: '3px' }}
      />
    );

    for (const text of [
      'Before fields',
      'After fields',
      'Before metrics',
      'After metrics',
    ]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }

    expect(
      screen.getByRole('button', { name: 'Field action' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Metric action' })
    ).toBeInTheDocument();
    expect(screen.getByText('Inputs').tagName).toBe('STRONG');
    expect(screen.getByText('Outputs').tagName).toBe('STRONG');
    expect(container.querySelector('.pair-layout')).toHaveStyle({
      margin: '3px',
    });
    expect(container.querySelector('.field-panel')).toBeInTheDocument();
    expect(container.querySelector('.metric-panel')).toBeInTheDocument();
    expect(container.querySelector('.kglab-metric-grid')).toHaveStyle({
      gap: '1rem',
    });
  });
});
