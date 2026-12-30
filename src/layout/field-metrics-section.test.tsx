import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FieldMetricsSection } from './field-metrics-section.tsx';
import { StatusText } from './notices.tsx';

describe('FieldMetricsSection', () => {
  it('renders a titled section with fields, metrics, and trailing content', () => {
    render(
      <FieldMetricsSection
        title="Stats"
        fields={<input aria-label="Seed" type="number" value={1} readOnly />}
        metrics={[{ label: 'Count', value: '4' }]}
        afterMetrics={<StatusText>Good</StatusText>}
      />
    );

    expect(screen.getByText('Stats')).toBeInTheDocument();
    expect(screen.getByLabelText('Seed')).toBeInTheDocument();
    expect(screen.getByText('Count')).toBeInTheDocument();
    expect(screen.getByText('Good')).toHaveClass('kglab-inline-status');
  });
});

describe('FieldMetricsSection optional props', () => {
  it('forwards every optional slot, class name, and style', () => {
    const { container } = render(
      <FieldMetricsSection
        title="Stats"
        fields={<input aria-label="Seed" readOnly value="1" />}
        metrics={[{ label: 'Count', value: '4' }]}
        titleElement="strong"
        metricsClassName="kglab-metric-grid"
        metricsStyle={{ gap: '1rem' }}
        beforeFields={<p>Before fields</p>}
        afterFields={<p>After fields</p>}
        beforeMetrics={<p>Before metrics</p>}
        afterMetrics={<p>After metrics</p>}
        actions={<button type="button">Resample</button>}
        className="field-metrics-section"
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
      screen.getByRole('button', { name: 'Resample' })
    ).toBeInTheDocument();
    expect(screen.getByText('Stats').tagName).toBe('STRONG');
    expect(container.querySelector('.field-metrics-section')).toHaveStyle({
      margin: '3px',
    });
    expect(container.querySelector('.kglab-metric-grid')).toHaveStyle({
      gap: '1rem',
    });
  });
});
