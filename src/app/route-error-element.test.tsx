import { cleanup, render } from '@testing-library/react';
import { within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RouteErrorElement } from './route-error-element.tsx';

describe('RouteErrorElement', () => {
  it('renders a route error element from router state', async () => {
    cleanup();

    const router = createMemoryRouter(
      [
        {
          path: '/',
          loader() {
            throw new Error('Loader failed');
          },
          element: <div>Never rendered</div>,
          errorElement: <RouteErrorElement />,
          // Data routers warn when a route with a loader hydrates without one.
          HydrateFallback: () => null,
        },
      ],
      { initialEntries: ['/'] }
    );

    const view = render(<RouterProvider router={router} />);

    const root = view.baseElement;
    const routeErrorView = within(root);

    expect(
      await routeErrorView.findByText('This tool page crashed')
    ).toBeInTheDocument();
    expect(
      routeErrorView.getByRole('button', { name: 'View route error' })
    ).toBeInTheDocument();
  });
});
