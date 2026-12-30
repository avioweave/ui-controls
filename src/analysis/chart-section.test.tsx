import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartSection } from './chart-section.tsx';

describe('ChartSection', () => {
  it('renders a titled chart shell with copy and surrounding slots', () => {
    render(
      <ChartSection
        title="Histogram"
        copy="Bucket counts."
        beforeChart={<span>Before chart</span>}
        afterChart={<span>After chart</span>}
      >
        <span>Chart body</span>
      </ChartSection>
    );

    expect(screen.getByText('Histogram')).toBeInTheDocument();
    expect(screen.getByText('Bucket counts.')).toBeInTheDocument();
    expect(screen.getByText('Before chart')).toBeInTheDocument();
    expect(screen.getByText('Chart body')).toBeInTheDocument();
    expect(screen.getByText('After chart')).toBeInTheDocument();
  });
});

describe('ChartSection optional props', () => {
  it('forwards every optional slot, ref, and class name', () => {
    const frameRef = createRef<HTMLDivElement>();

    const { container } = render(
      <ChartSection
        title="Distribution"
        titleElement="strong"
        copy="One bucket per bin."
        beforeChart={<p>Before chart</p>}
        afterChart={<p>After chart</p>}
        frameRef={frameRef}
        frameClassName="chart-frame-wide"
        className="chart-section"
      >
        <canvas aria-label="Histogram" />
      </ChartSection>
    );

    expect(screen.getByText('Before chart')).toBeInTheDocument();
    expect(screen.getByText('After chart')).toBeInTheDocument();
    expect(screen.getByText('One bucket per bin.')).toBeInTheDocument();
    expect(screen.getByText('Distribution').tagName).toBe('STRONG');
    expect(container.querySelector('.chart-section')).toBeInTheDocument();
    expect(frameRef.current).toHaveClass('chart-frame-wide');
  });
});
