import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MetricSurfaceList } from './metric-surface-list.tsx';

describe('MetricSurfaceList', () => {
  it('renders plain metrics alongside help-aware metrics', async () => {
    const user = userEvent.setup();
    const onHelp = vi.fn();

    render(
      <MetricSurfaceList
        items={[
          { label: 'Samples', value: '4,096' },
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

    expect(screen.getByText('Samples')).toBeInTheDocument();
    expect(screen.getByText('Chi squared')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'About chi squared' }));

    expect(onHelp).toHaveBeenCalledTimes(1);
  });
});

describe('MetricSurfaceList help item styling', () => {
  it('passes the disabled flag and value class name down to the help metric', () => {
    const { container } = render(
      <MetricSurfaceList
        items={[
          {
            kind: 'help',
            label: 'Chi squared',
            value: '1.02',
            detail: 'Lower is better',
            helpAriaLabel: 'About chi squared',
            onHelp: vi.fn(),
            helpTitle: 'Chi squared help',
            disabled: true,
            valueClassName: 'metric-value',
          },
        ]}
      />
    );

    expect(
      screen.getByRole('button', { name: 'About chi squared' })
    ).toBeDisabled();
    expect(container.querySelector('.metric-value')).toBeInTheDocument();
    expect(screen.getByText('Lower is better')).toBeInTheDocument();
  });
});
