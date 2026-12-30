import { render, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RouteCard } from './route-card.tsx';

describe('RouteCard', () => {
  const items = [
    { id: 'hash-a', path: '/hash-a', groupId: 'analysis', title: 'Hash' },
    { id: 'noise-a', path: '/noise-a', groupId: 'preview', title: 'Noise' },
    { id: 'prng-a', path: '/prng-a', groupId: 'analysis', title: 'PRNG' },
  ] as const;

  it('renders a standalone route card', () => {
    const view = render(<RouteCard item={items[0]} actionLabel="Inspect" />);

    expect(
      within(view.container).getByRole('link', { name: 'Inspect' })
    ).toHaveAttribute('href', '/hash-a');
    expect(within(view.container).queryByText('Measured checks.')).toBeNull();
  });

  it('renders a bare eyebrow for the root path', () => {
    const view = render(
      <RouteCard
        item={{ id: 'root', path: '/', groupId: 'analysis', title: 'Home' }}
      />
    );

    expect(within(view.container).getByText('/')).toBeInTheDocument();
  });

  it('lists the item functions when present', () => {
    const view = render(
      <RouteCard
        item={{
          id: 'hash-a',
          path: '/hash-a',
          groupId: 'analysis',
          title: 'Hash',
          functions: ['hashSeed', 'nextRandom'],
        }}
      />
    );

    expect(within(view.container).getByText('hashSeed')).toBeInTheDocument();
  });
});
