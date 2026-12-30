import { render, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GroupedRouteCardGrid } from './grouped-route-card-grid.tsx';

describe('GroupedRouteCardGrid', () => {
  const items = [
    { id: 'hash-a', path: '/hash-a', groupId: 'analysis', title: 'Hash' },
    { id: 'noise-a', path: '/noise-a', groupId: 'preview', title: 'Noise' },
    { id: 'prng-a', path: '/prng-a', groupId: 'analysis', title: 'PRNG' },
  ] as const;

  const groups = [
    { id: 'analysis', label: 'Analysis', summary: 'Measured checks.' },
    { id: 'preview', label: 'Preview', summary: 'Visual surfaces.' },
  ] as const;

  it('renders grouped route cards with default links', () => {
    const view = render(
      <GroupedRouteCardGrid
        items={items}
        groups={groups}
        getGroupId={(item) => item.groupId}
      />
    );

    expect(
      within(view.container)
        .getAllByRole('link', { name: 'Open page' })
        .map((link) => link.getAttribute('href'))
    ).toContain('/hash-a');
    expect(
      within(view.container).getByRole('heading', { name: 'PRNG' })
    ).toBeInTheDocument();
  });
});

describe('GroupedRouteCardGrid styling', () => {
  it('applies a custom class name and style', () => {
    const { container } = render(
      <GroupedRouteCardGrid
        items={[
          { id: 'hash-a', path: '/hash-a', groupId: 'analysis', title: 'Hash' },
        ]}
        groups={[{ id: 'analysis', label: 'Analysis' }]}
        getGroupId={(item) => item.groupId}
        className="card-grid"
        style={{ margin: '3px' }}
      />
    );

    expect(container.querySelector('.card-grid')).toHaveStyle({
      margin: '3px',
    });
  });

  it('forwards a custom action label to each card', () => {
    const view = render(
      <GroupedRouteCardGrid
        items={[
          { id: 'hash-a', path: '/hash-a', groupId: 'analysis', title: 'Hash' },
        ]}
        groups={[{ id: 'analysis', label: 'Analysis' }]}
        getGroupId={(item) => item.groupId}
        actionLabel="Inspect"
      />
    );

    expect(
      within(view.container).getByRole('link', { name: 'Inspect' })
    ).toBeInTheDocument();
  });
});
