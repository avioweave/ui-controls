import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NowPlayingCard } from './now-playing-card.tsx';

const LONG_TITLE =
  'A Title That Keeps Going Long After Any Reasonable Person Would Have Stopped Naming The Track';
const LONG_ARTIST =
  'The Extremely Verbose Collective Featuring Everyone Who Was In The Room That Afternoon';

describe('NowPlayingCard', () => {
  it('renders with only a title', () => {
    render(<NowPlayingCard title="Distant Static" />);

    const card = screen.getByRole('article', { name: 'Now playing' });
    expect(card).toBeInTheDocument();
    expect(screen.getByText('Distant Static')).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
    expect(document.querySelector('.kglab-now-playing-artist')).toBeNull();
    expect(document.querySelector('.kglab-now-playing-timing')).toBeNull();
    expect(document.querySelector('.kglab-now-playing-up-next')).toBeNull();
    expect(
      document.querySelector('.kglab-now-playing-status')
    ).toBeEmptyDOMElement();
  });

  it('renders with every optional prop set', () => {
    render(
      <NowPlayingCard
        title="Distant Static"
        artist="Violet District"
        coverArtUrl="/covers/distant-static.jpg"
        coverArtAlt="Distant Static cover art"
        coverArtPlaceholder="~"
        elapsedMs={65_000}
        durationMs={200_000}
        upNext="Ember Train — Stormglass Echo"
        upNextLabel="Next up"
        status="Synchronized with the shared timeline."
        statusTone="info"
        label="Station now playing"
        className="extra"
      />
    );

    const card = screen.getByRole('article', { name: 'Station now playing' });
    expect(card).toHaveClass('kglab-now-playing', 'extra');
    expect(
      screen.getByRole('img', { name: 'Distant Static cover art' })
    ).toHaveAttribute('src', '/covers/distant-static.jpg');
    expect(
      document.querySelector('.kglab-now-playing-cover-placeholder')
    ).toBeNull();
    expect(screen.getByText('Violet District')).toBeInTheDocument();
    expect(
      screen.getByLabelText('1:05 elapsed, 2:15 remaining')
    ).toBeInTheDocument();
    expect(screen.getByText('1:05')).toBeInTheDocument();
    expect(screen.getByText('-2:15')).toBeInTheDocument();
    expect(screen.getByText('Next up')).toBeInTheDocument();
    expect(
      screen.getByText('Ember Train — Stormglass Echo')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Synchronized with the shared timeline.')
    ).toHaveClass('kglab-now-playing-status-info');
  });

  it('falls back to a placeholder when cover art is null', () => {
    render(<NowPlayingCard title="Clockwork Bazaar" coverArtUrl={null} />);

    expect(screen.queryByRole('img')).toBeNull();
    const placeholder = document.querySelector(
      '.kglab-now-playing-cover-placeholder'
    );
    expect(placeholder).toHaveTextContent('♪');
    expect(placeholder).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows an unknown remaining time on a live timeline', () => {
    render(
      <NowPlayingCard
        title="Kognabo Radio"
        elapsedMs={95_000}
        durationMs={null}
      />
    );

    expect(screen.getByLabelText('1:35 elapsed')).toBeInTheDocument();
    expect(screen.getByText('--:--')).toBeInTheDocument();
  });

  it('clamps an elapsed time past the duration', () => {
    render(
      <NowPlayingCard
        title="Ember Train"
        elapsedMs={999_000}
        durationMs={60_000}
      />
    );

    expect(screen.getByText('1:00')).toBeInTheDocument();
    expect(screen.getByText('-0:00')).toBeInTheDocument();
  });

  it('ignores a non-positive duration', () => {
    render(<NowPlayingCard title="Ember Train" durationMs={0} />);

    expect(document.querySelector('.kglab-now-playing-timing')).toBeNull();
  });

  it('keeps long text truncatable and recoverable', () => {
    // jsdom has no layout, so overflow itself cannot be measured here: assert
    // the truncation classes are applied and the full text stays reachable
    // through the title attribute. The visual case is a Storybook story.
    render(
      <NowPlayingCard
        title={LONG_TITLE}
        artist={LONG_ARTIST}
        upNext={LONG_TITLE}
      />
    );

    const title = screen.getByText(LONG_TITLE, {
      selector: '.kglab-now-playing-title',
    });
    expect(title).toHaveAttribute('title', LONG_TITLE);
    expect(screen.getByText(LONG_ARTIST)).toHaveAttribute('title', LONG_ARTIST);
    expect(
      screen.getByText(LONG_TITLE, {
        selector: '.kglab-now-playing-up-next-value',
      })
    ).toHaveAttribute('title', LONG_TITLE);
  });

  it('omits the title attribute for non-string content', () => {
    render(
      <NowPlayingCard
        title={<em>Distant Static</em>}
        artist={<em>Violet District</em>}
        upNext={<em>Ember Train</em>}
      />
    );

    expect(
      document.querySelector('.kglab-now-playing-title')
    ).not.toHaveAttribute('title');
    expect(
      document.querySelector('.kglab-now-playing-artist')
    ).not.toHaveAttribute('title');
    expect(
      document.querySelector('.kglab-now-playing-up-next-value')
    ).not.toHaveAttribute('title');
  });

  it('tones the status slot for a degraded stream', () => {
    render(
      <NowPlayingCard
        title="Kognabo Radio"
        status="Stream offline, playing the local fallback."
        statusTone="danger"
      />
    );

    expect(
      screen.getByText('Stream offline, playing the local fallback.')
    ).toHaveClass('kglab-now-playing-status-danger');
  });
});
