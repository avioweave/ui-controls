import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MetricList } from './metric-list.tsx';

describe('MetricList', () => {
  it('renders one metric per item', () => {
    render(
      <MetricList
        items={[
          { label: 'Alpha', value: '1' },
          { label: 'Beta', value: '2' },
        ]}
      />
    );

    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});

describe('MetricList keys and styling', () => {
  it('keys by primitive labels and falls back to the index for element labels', () => {
    const { container } = render(
      <MetricList
        items={[
          { label: 'Alpha', value: '1' },
          { label: 42, value: '2' },
          { label: <em>Gamma</em>, value: '3' },
        ]}
        className="kglab-metric-grid"
        style={{ gap: '1rem' }}
      />
    );

    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('Gamma')).toBeInTheDocument();
    expect(container.querySelector('.kglab-metric-grid')).toHaveStyle({
      gap: '1rem',
    });
  });
});
