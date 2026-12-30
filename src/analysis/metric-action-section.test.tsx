import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MetricActionSection } from './metric-action-section.tsx';

describe('MetricActionSection', () => {
  it('renders metrics with an action row and routes clicks', async () => {
    const user = userEvent.setup();
    const onRerun = vi.fn();

    render(
      <MetricActionSection
        title="Results"
        metrics={[{ label: 'Collisions', value: '0' }]}
        actions={[{ label: 'Re-run', onClick: onRerun }]}
        copy="Measured over one run."
      />
    );

    expect(screen.getByText('Results')).toBeInTheDocument();
    expect(screen.getByText('Collisions')).toBeInTheDocument();
    expect(screen.getByText('Measured over one run.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Re-run' }));

    expect(onRerun).toHaveBeenCalledTimes(1);
  });
});

describe('MetricActionSection optional props', () => {
  it('forwards every optional slot, class name, and style', () => {
    const { container } = render(
      <MetricActionSection
        title="Results"
        metrics={[{ label: 'Count', value: '4' }]}
        actions={[{ label: 'Resample', onClick: vi.fn() }]}
        titleElement="strong"
        copy="Measured over one run."
        metricsClassName="kglab-metric-grid"
        metricsStyle={{ gap: '1rem' }}
        beforeMetrics={<p>Before metrics</p>}
        afterMetrics={<p>After metrics</p>}
        actionsInline
        className="metric-action-section"
        style={{ margin: '3px' }}
      />
    );

    expect(screen.getByText('Before metrics')).toBeInTheDocument();
    expect(screen.getByText('After metrics')).toBeInTheDocument();
    expect(screen.getByText('Measured over one run.')).toBeInTheDocument();
    expect(screen.getByText('Results').tagName).toBe('STRONG');
    expect(container.querySelector('.metric-action-section')).toHaveStyle({
      margin: '3px',
    });
    expect(container.querySelector('.kglab-metric-grid')).toHaveStyle({
      gap: '1rem',
    });
  });
});
