import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { ReactRouterConfiguredLabAppShell } from './react-router-configured-lab-app-shell.tsx';

describe('ReactRouterConfiguredLabAppShell', () => {
  it('renders a configured router app shell with outlet content', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <ReactRouterConfiguredLabAppShell
              hostname="localhost"
              brand={{
                title: 'Lab Controls',
                description: 'Reusable controls',
                logoSrc: '/logo.png',
                logoAlt: 'Lab logo',
              }}
              navigation={<nav>Route list</nav>}
              footerLinks={[
                { href: 'https://example.com/repo', label: 'Repo' },
              ]}
            />
          ),
          children: [
            {
              index: true,
              element: <div>Outlet body</div>,
            },
          ],
        },
      ],
      { initialEntries: ['/'] }
    );

    render(<RouterProvider router={router} />);

    expect(await screen.findByText('Outlet body')).toBeInTheDocument();
    expect(screen.getByText('Route list')).toBeInTheDocument();
    expect(screen.getByText('Local Dev Lab')).toBeInTheDocument();
    const repoLinks = screen.getAllByRole('link', { name: 'Repo' });
    expect(repoLinks).toHaveLength(1);
    expect(repoLinks[0]).toHaveAttribute('href', 'https://example.com/repo');
  });
});

describe('ReactRouterConfiguredLabAppShell without footer content', () => {
  it('renders no footer when neither a footer nor footer links are supplied', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <ReactRouterConfiguredLabAppShell
              brand={{
                title: 'Lab Controls',
                description: 'Reusable controls',
                logoSrc: '/logo.png',
                logoAlt: 'Lab logo',
              }}
              navigation={<nav aria-label="Primary">Navigation</nav>}
            />
          ),
          children: [{ path: 'hash', element: <div>Outlet body</div> }],
        },
      ],
      { initialEntries: ['/hash'] }
    );

    const { container } = render(<RouterProvider router={router} />);

    expect(await screen.findByText('Outlet body')).toBeInTheDocument();
    expect(container.querySelector('footer')).not.toBeInTheDocument();
  });
});
