import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SampleMapSection } from './sample-map-section.tsx';

const items = [
  { id: 'a', x: 10, y: 20, label: 'Alpha' },
  { id: 'b', x: 30, y: 40, label: 'Beta' },
] as const;

describe('SampleMapSection', () => {
  it('renders the section shell around the map', () => {
    render(
      <SampleMapSection
        title="Nearby samples"
        items={items}
        ariaLabel="Nearby sample map"
        getItemKey={(item) => item.id}
        getX={(item) => item.x}
        getY={(item) => item.y}
        renderItem={(item) => <span>{item.label}</span>}
      />
    );

    expect(screen.getByText('Nearby samples')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Nearby sample map' })
    ).toBeInTheDocument();
  });
});

describe('SampleMapSection optional props', () => {
  it('renders every optional slot, metric list, and class name', () => {
    const { container } = render(
      <SampleMapSection
        title="Samples"
        titleElement="strong"
        beforeMap={<p>Before map</p>}
        metrics={[{ label: 'Points', value: '2' }]}
        metricsClassName="kglab-metric-grid"
        metricsStyle={{ gap: '1rem' }}
        afterMetrics={<p>After metrics</p>}
        items={items}
        ariaLabel="Sample map"
        getItemKey={(item) => item.id}
        getX={(item) => item.x}
        getY={(item) => item.y}
        getItemClassName={(item) => (item.id === 'a' ? 'is-active' : null)}
        renderItem={(item) => <span>{item.label}</span>}
        safePaddingPercent={5}
        mapClassName="kglab-sample-map"
        className="sample-map-section"
      />
    );

    expect(screen.getByText('Before map')).toBeInTheDocument();
    expect(screen.getByText('After metrics')).toBeInTheDocument();
    expect(screen.getByText('Samples').tagName).toBe('STRONG');
    expect(container.querySelector('.sample-map-section')).toBeInTheDocument();
    expect(container.querySelector('.kglab-sample-map')).toBeInTheDocument();
    expect(container.querySelector('.kglab-metric-grid')).toHaveStyle({
      gap: '1rem',
    });
    expect(container.querySelector('.is-active')).toBeInTheDocument();
  });

  it('renders metrics without an explicit class name or style', () => {
    render(
      <SampleMapSection
        title="Samples"
        metrics={[{ label: 'Points', value: '2' }]}
        items={items}
        ariaLabel="Sample map"
        getItemKey={(item) => item.id}
        getX={(item) => item.x}
        getY={(item) => item.y}
        renderItem={(item) => <span>{item.label}</span>}
      />
    );

    expect(screen.getByText('Points')).toBeInTheDocument();
  });
});
