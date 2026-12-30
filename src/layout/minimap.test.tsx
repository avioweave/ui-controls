import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Minimap, type MinimapMarker } from './minimap.tsx';

const MARKERS: MinimapMarker[] = [
  { x: 0, y: 0, variant: 'player', label: 'You' },
  { x: 3, y: 2, variant: 'target', label: 'Target A' },
  { x: 1, y: 4, variant: 'item', label: 'Treasure' },
];

describe('Minimap', () => {
  it('renders with the correct role and label', () => {
    render(<Minimap width={5} height={5} markers={MARKERS} />);

    expect(screen.getByRole('img', { name: 'Minimap' })).toBeInTheDocument();
  });

  it('accepts a custom aria-label', () => {
    render(
      <Minimap width={5} height={5} markers={MARKERS} ariaLabel="World map" />
    );

    expect(screen.getByRole('img', { name: 'World map' })).toBeInTheDocument();
  });

  it('renders a marker for each entry', () => {
    const { container } = render(
      <Minimap width={5} height={5} markers={MARKERS} />
    );

    const markers = container.querySelectorAll('.kglab-minimap-marker');
    expect(markers).toHaveLength(3);
  });

  it('applies variant classes to markers', () => {
    const { container } = render(
      <Minimap width={5} height={5} markers={MARKERS} />
    );

    expect(
      container.querySelector('.kglab-minimap-marker-player')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.kglab-minimap-marker-target')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.kglab-minimap-marker-item')
    ).toBeInTheDocument();
  });

  it('defaults variant to target', () => {
    const { container } = render(
      <Minimap width={3} height={3} markers={[{ x: 1, y: 1 }]} />
    );

    expect(
      container.querySelector('.kglab-minimap-marker-target')
    ).toBeInTheDocument();
  });

  it('positions markers via percentage offsets', () => {
    const { container } = render(
      <Minimap
        width={5}
        height={5}
        markers={[{ x: 2, y: 3, variant: 'player' }]}
      />
    );

    const marker = container.querySelector('.kglab-minimap-marker')!;
    expect(marker.getAttribute('style')).toContain('left: 50%');
    expect(marker.getAttribute('style')).toContain('top: 70%');
  });

  it('sets the aspect ratio from dimensions', () => {
    const { container } = render(<Minimap width={8} height={4} markers={[]} />);

    const minimap = container.querySelector('.kglab-minimap')!;
    expect(minimap.getAttribute('style')).toContain('8 / 4');
  });

  it('applies custom className', () => {
    const { container } = render(
      <Minimap width={5} height={5} markers={[]} className="custom-map" />
    );

    expect(
      container.querySelector('.kglab-minimap.custom-map')
    ).toBeInTheDocument();
  });

  it('renders with no markers without error', () => {
    const { container } = render(<Minimap width={3} height={3} markers={[]} />);

    const markers = container.querySelectorAll('.kglab-minimap-marker');
    expect(markers).toHaveLength(0);
  });
  /**
   * `.kglab-minimap-marker` transitions `left` and `top`. A transition
   * interpolates between two computed styles of the same element, so a marker
   * that is remounted on every move has no first style to leave and the glide
   * never runs. Node identity is the only thing that can be asserted here -
   * jsdom computes no transitions - and it is the thing the CSS depends on.
   */
  it('keeps a marker its own DOM node while it moves', () => {
    const { container, rerender } = render(
      <Minimap
        width={5}
        height={5}
        markers={[{ id: 'player', x: 1, y: 1, variant: 'player' }]}
      />
    );

    const before = container.querySelector('.kglab-minimap-marker');

    rerender(
      <Minimap
        width={5}
        height={5}
        markers={[{ id: 'player', x: 2, y: 1, variant: 'player' }]}
      />
    );

    const after = container.querySelector('.kglab-minimap-marker');

    expect(after).toBe(before);
    expect(after).toHaveStyle({ left: '50%' });
  });

  /**
   * Without an `id`, order is the identity, and it survives a move too.
   *
   * No assertion about React's missing-key warning here, deliberately: React
   * dedupes that warning per owner component, and `Minimap` has already
   * rendered several times by the time this test runs, so a
   * `not.toHaveBeenCalled()` would be green for a reason that has nothing to
   * do with the key.
   */
  it('keeps identity across a move for a caller that passes no id', () => {
    const { container, rerender } = render(
      <Minimap width={5} height={5} markers={[{ x: 1, y: 1 }]} />
    );

    const before = container.querySelector('.kglab-minimap-marker');

    rerender(<Minimap width={5} height={5} markers={[{ x: 3, y: 1 }]} />);

    expect(container.querySelector('.kglab-minimap-marker')).toBe(before);
  });

  /**
   * A player standing on a trap is ordinary. Keyed by coordinates both markers
   * claimed the same key, which React reports and then reconciles by leaving a
   * stale node behind - see the test below.
   */
  it('renders both markers when two share a cell, without a key collision', () => {
    const complaints = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    const { container } = render(
      <Minimap
        width={5}
        height={5}
        markers={[
          { id: 'player', x: 2, y: 2, variant: 'player', label: 'You' },
          { id: 'trap', x: 2, y: 2, variant: 'danger', label: 'Trap' },
        ]}
      />
    );

    expect(container.querySelectorAll('.kglab-minimap-marker')).toHaveLength(2);
    expect(complaints).not.toHaveBeenCalled();

    complaints.mockRestore();
  });

  it('leaves no stale marker when one of a colliding pair moves away', () => {
    const complaints = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    const { container, rerender } = render(
      <Minimap
        width={5}
        height={5}
        markers={[
          { id: 'player', x: 2, y: 2, variant: 'player', label: 'You' },
          { id: 'trap', x: 2, y: 2, variant: 'danger', label: 'Trap' },
        ]}
      />
    );

    rerender(
      <Minimap
        width={5}
        height={5}
        markers={[
          { id: 'player', x: 3, y: 2, variant: 'player', label: 'You' },
          { id: 'trap', x: 2, y: 2, variant: 'danger', label: 'Trap' },
        ]}
      />
    );

    const placed = [...container.querySelectorAll('.kglab-minimap-marker')].map(
      (marker) => `${marker.className} ${(marker as HTMLElement).style.left}`
    );

    expect(placed).toEqual([
      'kglab-minimap-marker kglab-minimap-marker-player 70%',
      'kglab-minimap-marker kglab-minimap-marker-danger 50%',
    ]);
    expect(complaints).not.toHaveBeenCalled();

    complaints.mockRestore();
  });

  /** An `id` outranks order, so a reordered list does not swap two markers. */
  it('follows the id rather than the position in the array', () => {
    const { container, rerender } = render(
      <Minimap
        width={5}
        height={5}
        markers={[
          { id: 'player', x: 0, y: 0, variant: 'player' },
          { id: 'trap', x: 4, y: 4, variant: 'danger' },
        ]}
      />
    );

    const player = container.querySelector('.kglab-minimap-marker-player');

    rerender(
      <Minimap
        width={5}
        height={5}
        markers={[
          { id: 'trap', x: 4, y: 4, variant: 'danger' },
          { id: 'player', x: 1, y: 0, variant: 'player' },
        ]}
      />
    );

    expect(container.querySelector('.kglab-minimap-marker-player')).toBe(
      player
    );
  });
});
