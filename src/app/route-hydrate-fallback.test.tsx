import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RouteHydrateFallback } from './route-hydrate-fallback.tsx';

describe('route hydrate fallback', () => {
  it('renders the default loading copy', () => {
    render(<RouteHydrateFallback />);

    expect(screen.getByText('Loading')).toBeInTheDocument();
    expect(screen.getByText('Preparing Route')).toBeInTheDocument();
    expect(
      screen.getByText('Loading the selected tool page.')
    ).toBeInTheDocument();
  });

  it('renders custom loading copy', () => {
    render(
      <RouteHydrateFallback
        eyebrow="Booting"
        title="Starting Demo"
        summary="Loading custom route content."
      />
    );

    expect(screen.getByText('Booting')).toBeInTheDocument();
    expect(screen.getByText('Starting Demo')).toBeInTheDocument();
    expect(
      screen.getByText('Loading custom route content.')
    ).toBeInTheDocument();
  });
});
