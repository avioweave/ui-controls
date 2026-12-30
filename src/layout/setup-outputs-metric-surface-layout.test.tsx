import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SetupOutputsMetricSurfaceLayout } from './setup-outputs-metric-surface-layout.tsx';

describe('SetupOutputsMetricSurfaceLayout', () => {
  it('renders fields beside a metric surface with help affordances', async () => {
    const user = userEvent.setup();
    const onHelp = vi.fn();

    render(
      <SetupOutputsMetricSurfaceLayout
        fields={<span>Field body</span>}
        outputItems={[
          { label: 'Collisions', value: '0' },
          {
            kind: 'help',
            label: 'Chi squared',
            value: '1.02',
            helpAriaLabel: 'About chi squared',
            onHelp,
          },
        ]}
      />
    );

    expect(screen.getByText('Field body')).toBeInTheDocument();
    expect(screen.getByText('Collisions')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'About chi squared' }));

    expect(onHelp).toHaveBeenCalledTimes(1);
  });
});

describe('SetupOutputsMetricSurfaceLayout optional props', () => {
  it('forwards every optional slot, class name, and style', () => {
    const { container } = render(
      <SetupOutputsMetricSurfaceLayout
        fields={<input aria-label="Seed" readOnly value="1" />}
        outputItems={[{ label: 'Samples', value: '4,096' }]}
        beforeInputs={<p>Before inputs</p>}
        afterInputs={<p>After inputs</p>}
        beforeOutputs={<p>Before outputs</p>}
        afterOutputs={<p>After outputs</p>}
        outputsClassName="outputs-grid"
        outputsStyle={{ gap: '1rem' }}
        className="surface-layout"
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

    expect(container.querySelector('.surface-layout')).toHaveStyle({
      margin: '3px',
    });
    expect(container.querySelector('.outputs-grid')).toHaveStyle({
      gap: '1rem',
    });
  });
});
