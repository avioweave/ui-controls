import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FieldMetricsPairLayout } from './field-metrics-pair-layout.tsx';

describe('FieldMetricsPairLayout', () => {
  it('renders fields and metrics on both sides', () => {
    render(
      <FieldMetricsPairLayout
        leftTitle="Hash"
        leftFields={<span>Left fields</span>}
        leftMetrics={[{ label: 'Left metric', value: '1' }]}
        rightTitle="PRNG"
        rightFields={<span>Right fields</span>}
        rightMetrics={[{ label: 'Right metric', value: '2' }]}
      />
    );

    expect(screen.getByText('Hash')).toBeInTheDocument();
    expect(screen.getByText('Left fields')).toBeInTheDocument();
    expect(screen.getByText('Left metric')).toBeInTheDocument();
    expect(screen.getByText('PRNG')).toBeInTheDocument();
    expect(screen.getByText('Right fields')).toBeInTheDocument();
    expect(screen.getByText('Right metric')).toBeInTheDocument();
  });
});

describe('FieldMetricsPairLayout optional props', () => {
  it('forwards every optional slot, class name, and style to both columns', () => {
    const { container } = render(
      <FieldMetricsPairLayout
        leftTitle="Inputs"
        leftFields={<input aria-label="Seed" readOnly value="1" />}
        leftMetrics={[{ label: 'Count', value: '4' }]}
        rightTitle="Outputs"
        rightFields={<input aria-label="Scale" readOnly value="2" />}
        rightMetrics={[{ label: 'Mean', value: '0.5' }]}
        leftTitleElement="strong"
        rightTitleElement="strong"
        leftBeforeFields={<p>Left before fields</p>}
        leftAfterFields={<p>Left after fields</p>}
        leftBeforeMetrics={<p>Left before metrics</p>}
        leftAfterMetrics={<p>Left after metrics</p>}
        rightBeforeFields={<p>Right before fields</p>}
        rightAfterFields={<p>Right after fields</p>}
        rightBeforeMetrics={<p>Right before metrics</p>}
        rightAfterMetrics={<p>Right after metrics</p>}
        leftActions={<button type="button">Left action</button>}
        rightActions={<button type="button">Right action</button>}
        leftClassName="left-panel"
        rightClassName="right-panel"
        leftMetricsClassName="left-metrics"
        leftMetricsStyle={{ gap: '1rem' }}
        rightMetricsClassName="right-metrics"
        rightMetricsStyle={{ gap: '2rem' }}
        className="pair-layout"
        style={{ margin: '3px' }}
      />
    );

    for (const text of [
      'Left before fields',
      'Left after fields',
      'Left before metrics',
      'Left after metrics',
      'Right before fields',
      'Right after fields',
      'Right before metrics',
      'Right after metrics',
    ]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }

    expect(
      screen.getByRole('button', { name: 'Left action' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Right action' })
    ).toBeInTheDocument();
    expect(screen.getByText('Inputs').tagName).toBe('STRONG');
    expect(screen.getByText('Outputs').tagName).toBe('STRONG');
    expect(container.querySelector('.pair-layout')).toHaveStyle({
      margin: '3px',
    });
    expect(container.querySelector('.left-panel')).toBeInTheDocument();
    expect(container.querySelector('.right-panel')).toBeInTheDocument();
    expect(container.querySelector('.left-metrics')).toHaveStyle({
      gap: '1rem',
    });
    expect(container.querySelector('.right-metrics')).toHaveStyle({
      gap: '2rem',
    });
  });
});
