import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { RouteErrorPanel } from './route-error-panel.tsx';

describe('RouteErrorPanel', () => {
  it('renders a route error panel with route-specific copy', async () => {
    const user = userEvent.setup();

    render(<RouteErrorPanel error={new Error('Broken route')} />);

    expect(screen.getByText('Route Error')).toBeInTheDocument();
    expect(screen.getByText('This tool page crashed')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'View route error' }));
    expect(
      screen.getByRole('dialog', { name: 'Route error details' })
    ).toBeInTheDocument();
  });

  it('accepts localized label overrides', async () => {
    const user = userEvent.setup();

    render(
      <RouteErrorPanel
        error={new Error('Broken')}
        eyebrow="Routenfehler"
        title="Diese Seite ist abgestürzt"
        detailsTitle="Fehlerdetails"
        detailsButtonLabel="Fehler anzeigen"
        copyButtonLabel="Fehler kopieren"
      />
    );

    expect(screen.getByText('Routenfehler')).toBeInTheDocument();
    expect(screen.getByText('Diese Seite ist abgestürzt')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Fehler anzeigen' }));
    expect(
      screen.getByRole('dialog', { name: 'Fehlerdetails' })
    ).toBeInTheDocument();
  });
});
