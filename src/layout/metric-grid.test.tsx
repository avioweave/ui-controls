import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Metric } from './metric.tsx';
import { MetricGrid } from './metric-grid.tsx';

describe('MetricGrid', () => {
  it('wraps metrics and keeps caller class names', () => {
    render(
      <MetricGrid className="extra">
        <Metric label="Samples" value="4,096" />
      </MetricGrid>
    );

    const grid = screen.getByText('Samples').closest('.extra');
    expect(grid).toBeInTheDocument();
  });
});
