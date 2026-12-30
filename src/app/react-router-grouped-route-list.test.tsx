import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { ReactRouterGroupedRouteList } from './react-router-grouped-route-list.tsx';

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

describe('ReactRouterGroupedRouteList', () => {
  it('renders grouped route list with active route state from location', () => {
    render(
      <MemoryRouter initialEntries={['/position']}>
        <ReactRouterGroupedRouteList
          items={items}
          groups={groups}
          getGroupId={(item) => item.groupId}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { current: 'page' })).toHaveAttribute(
      'href',
      '/position'
    );
  });
});
