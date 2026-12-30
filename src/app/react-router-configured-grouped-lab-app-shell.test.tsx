import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { ReactRouterConfiguredGroupedLabAppShell } from './react-router-configured-grouped-lab-app-shell.tsx';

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

describe('ReactRouterConfiguredGroupedLabAppShell', () => {
  it('renders a configured grouped router app shell from items and groups', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <ReactRouterConfiguredGroupedLabAppShell
              hostname="localhost"
              brand={{
                title: 'Lab Controls',
                description: 'Reusable controls',
                logoSrc: '/logo.png',
                logoAlt: 'Lab logo',
              }}
              items={items}
              groups={groups}
              groupIdKey="groupId"
              footerLinks={[
                { href: 'https://example.com/repo', label: 'Repo' },
              ]}
            />
          ),
          children: [
            {
              path: 'position',
              element: <div>Grouped outlet body</div>,
            },
          ],
        },
      ],
      { initialEntries: ['/position'] }
    );

    render(<RouterProvider router={router} />);

    expect(await screen.findByText('Grouped outlet body')).toBeInTheDocument();
    const activeLinks = screen.getAllByRole('link', { current: 'page' });
    expect(activeLinks).toHaveLength(1);
    expect(activeLinks[0]).toHaveAttribute('href', '/position');
    const repoLinks = screen.getAllByRole('link', { name: 'Repo' });
    expect(repoLinks).toHaveLength(1);
    expect(repoLinks[0]).toHaveAttribute('href', 'https://example.com/repo');
  });
});
