import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PositionedSampleMap } from './positioned-sample-map.tsx';

const items = [
  { id: 'a', x: 10, y: 20, label: 'Alpha' },
  { id: 'b', x: 30, y: 40, label: 'Beta' },
] as const;

describe('PositionedSampleMap', () => {
  it('renders positioned map nodes', () => {
    render(
      <PositionedSampleMap
        items={items}
        ariaLabel="Sample map"
        getItemKey={(item) => item.id}
        getX={(item) => item.x}
        getY={(item) => item.y}
        renderItem={(item) => <span>{item.label}</span>}
      />
    );

    expect(screen.getByRole('img', { name: 'Sample map' })).toBeInTheDocument();
    expect(
      screen.getByText('Alpha').closest('.kglab-sample-map-node')
    ).toBeInTheDocument();
  });
});

describe('PositionedSampleMap bounds', () => {
  it('centres a single item and renders nothing for an empty list', () => {
    const { container, rerender } = render(
      <PositionedSampleMap
        items={[{ id: 'only', x: 5, y: 9, label: 'Only' }]}
        ariaLabel="Sample map"
        getItemKey={(item) => item.id}
        getX={(item) => item.x}
        getY={(item) => item.y}
        renderItem={(item) => <span>{item.label}</span>}
      />
    );

    const node = container.querySelector('.kglab-sample-map-node');

    expect(node).toHaveStyle({ left: '16%', top: '16%' });

    rerender(
      <PositionedSampleMap
        items={[]}
        ariaLabel="Sample map"
        getItemKey={(item: { id: string }) => item.id}
        getX={() => 0}
        getY={() => 0}
        renderItem={() => null}
      />
    );

    expect(
      container.querySelector('.kglab-sample-map-node')
    ).not.toBeInTheDocument();
  });

  it('spreads items that decrease along both axes', () => {
    const { container } = render(
      <PositionedSampleMap
        items={[
          { id: 'a', x: 100, y: 100, label: 'A' },
          { id: 'b', x: 0, y: 0, label: 'B' },
        ]}
        ariaLabel="Sample map"
        getItemKey={(item) => item.id}
        getX={(item) => item.x}
        getY={(item) => item.y}
        renderItem={(item) => <span>{item.label}</span>}
      />
    );

    const [first, second] = [
      ...container.querySelectorAll('.kglab-sample-map-node'),
    ] as HTMLElement[];

    expect(first).toHaveStyle({ left: '84%', top: '84%' });
    expect(second).toHaveStyle({ left: '16%', top: '16%' });
  });
});
