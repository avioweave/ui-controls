import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SetupOutputsMetricsFactsLayout } from './setup-outputs-metrics-facts-layout.tsx';

describe('SetupOutputsMetricsFactsLayout', () => {
  it('renders fields, metrics, and facts together', () => {
    render(
      <SetupOutputsMetricsFactsLayout
        fields={<span>Field body</span>}
        metrics={[{ label: 'Collisions', value: '0' }]}
        facts={[{ label: 'Algorithm', value: 'xorshift32' }]}
      />
    );

    expect(screen.getByText('Field body')).toBeInTheDocument();
    expect(screen.getByText('Collisions')).toBeInTheDocument();
    expect(screen.getByText('Algorithm:')).toBeInTheDocument();
    expect(screen.getByText('xorshift32')).toBeInTheDocument();
  });
});

describe('SetupOutputsMetricsFactsLayout optional props', () => {
  it('forwards every optional slot, class name, and style', () => {
    const { container } = render(
      <SetupOutputsMetricsFactsLayout
        fields={<input aria-label="Seed" readOnly value="1" />}
        metrics={[{ label: 'Count', value: '4' }]}
        facts={[{ label: 'Mode', value: 'Hash' }]}
        beforeInputs={<p>Before inputs</p>}
        afterInputs={<p>After inputs</p>}
        beforeOutputs={<p>Before outputs</p>}
        afterOutputs={<p>After outputs</p>}
        metricsClassName="metrics-grid"
        factsClassName="facts-grid"
        className="facts-layout"
        style={{ margin: '3px' }}
      />
    );

    for (const text of [
      'Before inputs',
      'After inputs',
      'Before outputs',
      'After outputs',
    ]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }

    expect(container.querySelector('.facts-layout')).toHaveStyle({
      margin: '3px',
    });
    expect(container.querySelector('.metrics-grid')).toBeInTheDocument();
    expect(container.querySelector('.facts-grid')).toBeInTheDocument();
  });
});
