import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { ReactRouterGroupedRouteCardGrid } from './react-router-grouped-route-card-grid.tsx';

const groups = [
  { id: 'core', label: 'Core', summary: 'Core tools.' },
  { id: 'world', label: 'World', summary: 'World tools.' },
] as const;

const items = [
  {
    path: '/hash',
    groupId: 'core',
    title: 'Hash',
    summary: 'Seed hashing',
  },
  {
    path: '/position',
    groupId: 'world',
    title: 'Position',
    summary: 'World mapping',
  },
] as const;

describe('ReactRouterGroupedRouteCardGrid', () => {
  it('renders grouped route card grid with NavLink-backed cards', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <ReactRouterGroupedRouteCardGrid
          items={items}
          groups={groups}
          getGroupId={(item) => item.groupId}
        />
      </MemoryRouter>
    );

    // Cards expose the title as a heading; the link carries the action label.
    expect(screen.getByRole('heading', { name: 'Hash' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Position' })
    ).toBeInTheDocument();

    const cardLinks = screen.getAllByRole('link', { name: 'Open page' });
    expect(cardLinks).toHaveLength(2);
    expect(cardLinks[0]).toHaveAttribute('href', '/hash');
    expect(cardLinks[1]).toHaveAttribute('href', '/position');
  });
});
