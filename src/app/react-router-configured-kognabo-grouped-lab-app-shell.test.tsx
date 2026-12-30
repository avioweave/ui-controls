import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { ReactRouterConfiguredKognaboGroupedLabAppShell } from './react-router-configured-kognabo-grouped-lab-app-shell.tsx';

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

describe('ReactRouterConfiguredKognaboGroupedLabAppShell', () => {
  it('renders a configured grouped Kognabo router shell with default footer links', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <ReactRouterConfiguredKognaboGroupedLabAppShell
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
              repositoryHref="https://example.com/repo"
              repositoryLabel="Repo"
            />
          ),
          children: [
            {
              path: 'hash',
              element: <div>Kognabo outlet body</div>,
            },
          ],
        },
      ],
      { initialEntries: ['/hash'] }
    );

    render(<RouterProvider router={router} />);

    expect(await screen.findByText('Kognabo outlet body')).toBeInTheDocument();
    const repoLinks = screen.getAllByRole('link', { name: 'Repo' });
    expect(repoLinks).toHaveLength(1);
    expect(repoLinks[0]).toHaveAttribute('href', 'https://example.com/repo');
    expect(
      screen.getByRole('link', { name: 'Lab Controls Repo' })
    ).toHaveAttribute(
      'href',
      'https://git.lewismoten.com/kognabo/lab-controls'
    );
    expect(screen.getByRole('link', { name: 'Lab' })).toHaveAttribute(
      'href',
      'https://lab.kognabo.com'
    );
    expect(screen.getByRole('link', { name: 'Kognabo' })).toHaveAttribute(
      'href',
      'https://kognabo.com'
    );
  });
});

describe('ReactRouterConfiguredKognaboGroupedLabAppShell optional props', () => {
  it('forwards every optional footer link, class name, and style through the shell', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <ReactRouterConfiguredKognaboGroupedLabAppShell
              hostname="lab.kognabo.com"
              brand={{
                title: 'Lab Controls',
                description: 'Reusable controls',
                logoSrc: '/logo.png',
                logoAlt: 'Lab logo',
              }}
              items={items}
              groups={groups}
              getGroupId={(item) => item.groupId}
              repositoryHref="https://example.com/repo"
              repositoryLabel="Repo"
              labControlsRepositoryHref="https://example.com/lab-controls"
              includeLabControlsRepository
              labHref="https://example.com/lab"
              labLabel="Custom Lab"
              homeHref="https://example.com/home"
              homeLabel="Custom Home"
              footer={<p>Custom footer</p>}
              className="shell"
              sidebarClassName="shell-sidebar"
              mainClassName="shell-main"
              navigationClassName="shell-navigation"
              navigationStyle={{ gap: '1rem' }}
              style={{ margin: '3px' }}
            />
          ),
          children: [
            {
              path: 'hash',
              element: <div>Kognabo outlet body</div>,
            },
          ],
        },
      ],
      { initialEntries: ['/hash'] }
    );

    const { container } = render(<RouterProvider router={router} />);

    expect(await screen.findByText('Kognabo outlet body')).toBeInTheDocument();
    expect(screen.getByText('Custom footer')).toBeInTheDocument();
    expect(container.querySelector('.shell')).toHaveStyle({ margin: '3px' });
    expect(container.querySelector('.shell-sidebar')).toBeInTheDocument();
    expect(container.querySelector('.shell-main')).toBeInTheDocument();
    expect(container.querySelector('.shell-navigation')).toHaveStyle({
      gap: '1rem',
    });
  });

  it('omits the lab controls repository link when it is switched off', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <ReactRouterConfiguredKognaboGroupedLabAppShell
              brand={{
                title: 'Lab Controls',
                description: 'Reusable controls',
                logoSrc: '/logo.png',
                logoAlt: 'Lab logo',
              }}
              items={items}
              groups={groups}
              groupIdKey="groupId"
              repositoryHref="https://example.com/repo"
              includeLabControlsRepository={false}
            />
          ),
          children: [
            {
              path: 'hash',
              element: <div>Kognabo outlet body</div>,
            },
          ],
        },
      ],
      { initialEntries: ['/hash'] }
    );

    render(<RouterProvider router={router} />);

    expect(await screen.findByText('Kognabo outlet body')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Lab Controls Repo' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Repository' })
    ).toBeInTheDocument();
  });
});
