import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';
import { TimelineScrubber } from './timeline-scrubber.tsx';
import type { TimelineMarker } from './timeline-scrubber.tsx';

// jsdom gives every element a zero-size rect, so pointer maths needs a real one.
// 200px wide starting at x=0 makes clientX the position percentage doubled.
const TRACK_WIDTH = 200;

function stubTrackRect() {
  const track = screen.getByRole('slider');
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: TRACK_WIDTH,
    bottom: 8,
    width: TRACK_WIDTH,
    height: 8,
    toJSON: () => ({}),
  });
  return track;
}

function collapseTrackRect() {
  const track = screen.getByRole('slider');
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
    width: 0,
    left: 0,
  } as DOMRect);
  return track;
}

const markers: TimelineMarker[] = [
  { atMs: 0, label: 'Cold open', icon: '🎬' },
  { atMs: 50_000, label: 'Boss appears', kind: 'combat' },
];

function renderScrubber(
  props: Partial<ComponentProps<typeof TimelineScrubber>> = {}
) {
  const onSeek = vi.fn();
  const onScrub = vi.fn();
  const view = render(
    <TimelineScrubber
      durationMs={100_000}
      positionMs={25_000}
      onSeek={onSeek}
      onScrub={onScrub}
      {...props}
    />
  );
  return { onSeek, onScrub, ...view };
}

function valueNow() {
  return Number(screen.getByRole('slider').getAttribute('aria-valuenow'));
}

describe('TimelineScrubber', () => {
  /**
   * A scrub is a drag past the ends of the track, and the times either side of
   * it are the text the press would otherwise start selecting. The track is
   * focusable, so cancelling the press has to take the focus back by hand.
   */
  it('cancels the press that starts the scrub and keeps the focus', () => {
    renderScrubber();
    stubTrackRect();
    const track = screen.getByRole('slider');
    const press = createEvent.pointerDown(track, {
      button: 0,
      pointerId: 1,
      clientX: 100,
    });

    fireEvent(track, press);

    expect(press.defaultPrevented).toBe(true);
    expect(track).toHaveFocus();
  });

  it('renders the position as a slider with a clock valuetext', () => {
    renderScrubber();

    const track = screen.getByRole('slider');
    expect(track).toHaveAttribute('aria-valuemin', '0');
    expect(track).toHaveAttribute('aria-valuemax', '100000');
    expect(track).toHaveAttribute('aria-valuenow', '25000');
    expect(track).toHaveAttribute('aria-valuetext', '0:25');
    expect(track).toHaveAttribute('aria-label', 'Timeline');
  });

  it('shows the current and total times', () => {
    renderScrubber();

    expect(screen.getByText('0:25')).toBeInTheDocument();
    expect(screen.getByText('1:40')).toBeInTheDocument();
  });

  it('hides the time readout on request', () => {
    renderScrubber({ hideTimeLabels: true });

    expect(screen.queryByText('1:40')).not.toBeInTheDocument();
  });

  it('takes a custom aria label', () => {
    renderScrubber({ ariaLabel: 'Replay' });

    expect(screen.getByRole('slider')).toHaveAttribute('aria-label', 'Replay');
  });

  it('names the marker under the head in the valuetext', () => {
    renderScrubber({ markers, positionMs: 50_500 });

    expect(screen.getByRole('slider')).toHaveAttribute(
      'aria-valuetext',
      '0:51, Boss appears'
    );
  });

  it('ignores markers further than the snap tolerance', () => {
    renderScrubber({ markers, positionMs: 70_000 });

    expect(screen.getByRole('slider')).toHaveAttribute(
      'aria-valuetext',
      '1:10'
    );
  });

  it('picks the closer of two markers in range', () => {
    renderScrubber({
      markers: [
        { atMs: 24_000, label: 'Far' },
        { atMs: 25_400, label: 'Near' },
      ],
    });

    expect(screen.getByRole('slider')).toHaveAttribute(
      'aria-valuetext',
      '0:25, Near'
    );
  });

  it('draws a tick per marker with its kind', () => {
    const { container } = renderScrubber({ markers });

    const ticks = container.querySelectorAll('.kglab-timeline-scrubber-marker');
    expect(ticks).toHaveLength(2);
    expect(ticks[1]).toHaveAttribute('data-kind', 'combat');
    expect(ticks[1]).toHaveAttribute('title', 'Boss appears');
    expect(ticks[1]).toHaveStyle({ left: '50%' });
  });

  it('draws the buffered extent behind the played fill', () => {
    const { container } = renderScrubber({ bufferedMs: 60_000 });

    expect(
      container.querySelector('.kglab-timeline-scrubber-buffered')
    ).toHaveStyle({ width: '60%' });
    expect(
      container.querySelector('.kglab-timeline-scrubber-played')
    ).toHaveStyle({ width: '25%' });
  });

  it('omits the buffered fill when no buffer is given', () => {
    const { container } = renderScrubber();

    expect(
      container.querySelector('.kglab-timeline-scrubber-buffered')
    ).toBeNull();
  });

  it('clamps a position and a buffer past the duration', () => {
    const { container } = renderScrubber({
      positionMs: 400_000,
      bufferedMs: 400_000,
    });

    expect(valueNow()).toBe(100_000);
    expect(
      container.querySelector('.kglab-timeline-scrubber-buffered')
    ).toHaveStyle({ width: '100%' });
  });

  it('clamps a negative position to the start', () => {
    renderScrubber({ positionMs: -5_000 });

    expect(valueNow()).toBe(0);
  });

  it('treats a non-finite position as the start', () => {
    renderScrubber({ positionMs: Number.NaN });

    expect(valueNow()).toBe(0);
  });

  it('floors a non-positive duration at one millisecond', () => {
    renderScrubber({ durationMs: 0, positionMs: 10 });

    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuemax', '1');
  });

  describe('pointer scrubbing', () => {
    it('previews while dragging and commits on release', () => {
      const { onSeek, onScrub } = renderScrubber();
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });
      expect(valueNow()).toBe(50_000);
      expect(onScrub).toHaveBeenLastCalledWith(50_000);
      expect(onSeek).not.toHaveBeenCalled();

      fireEvent.pointerMove(window, { clientX: 150 });
      expect(valueNow()).toBe(75_000);
      expect(onScrub).toHaveBeenLastCalledWith(75_000);
      expect(onSeek).not.toHaveBeenCalled();

      fireEvent.pointerUp(window);
      expect(onSeek).toHaveBeenCalledExactlyOnceWith(75_000);
    });

    it('keeps tracking a drag that leaves the track', () => {
      const { onSeek } = renderScrubber();
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });
      fireEvent.pointerMove(window, { clientX: 900 });
      fireEvent.pointerMove(window, { clientX: -400 });
      fireEvent.pointerUp(window);

      expect(onSeek).toHaveBeenCalledExactlyOnceWith(0);
    });

    it('commits the last preview when the pointer is cancelled', () => {
      const { onSeek } = renderScrubber();
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 40 });
      fireEvent.pointerCancel(window);

      expect(onSeek).toHaveBeenCalledExactlyOnceWith(20_000);
    });

    it('returns to the committed position after release', () => {
      const { rerender } = renderScrubber();
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 180 });
      expect(valueNow()).toBe(90_000);

      fireEvent.pointerUp(window);
      rerender(
        <TimelineScrubber
          durationMs={100_000}
          positionMs={25_000}
          onSeek={vi.fn()}
        />
      );
      expect(valueNow()).toBe(25_000);
    });

    it('stops listening once the drag ends', () => {
      const { onScrub } = renderScrubber();
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });
      fireEvent.pointerUp(window);
      onScrub.mockClear();

      fireEvent.pointerMove(window, { clientX: 10 });
      expect(onScrub).not.toHaveBeenCalled();
    });

    it('ignores non-primary buttons', () => {
      const { onSeek, onScrub } = renderScrubber();
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 2, clientX: 100 });
      fireEvent.pointerUp(window);

      expect(onScrub).not.toHaveBeenCalled();
      expect(onSeek).not.toHaveBeenCalled();
    });

    it('ignores a pointer press while disabled', () => {
      const { onSeek, onScrub } = renderScrubber({ disabled: true });
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });

      expect(onScrub).not.toHaveBeenCalled();
      expect(onSeek).not.toHaveBeenCalled();
    });

    it('reads the start of an unmeasured track as zero', () => {
      const { onSeek } = renderScrubber();
      const track = collapseTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });
      fireEvent.pointerUp(window);

      expect(onSeek).toHaveBeenCalledExactlyOnceWith(0);
    });

    it('scrubbing marks the control and grows the head', () => {
      const { container } = renderScrubber();
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });
      expect(container.firstChild).toHaveClass(
        'kglab-timeline-scrubber--scrubbing'
      );

      fireEvent.pointerUp(window);
      expect(container.firstChild).not.toHaveClass(
        'kglab-timeline-scrubber--scrubbing'
      );
    });
  });

  describe('preview', () => {
    /**
     * The preview is not a status region. It follows the pointer, so a live
     * one would announce a position per move - and the slider already carries
     * the same clock and marker in aria-valuetext.
     */
    const preview = () =>
      document.querySelector('.kglab-timeline-scrubber-preview');

    it('shows the nearest marker only while scrubbing', () => {
      renderScrubber({ markers });
      const track = stubTrackRect();

      expect(preview()).not.toBeInTheDocument();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });
      expect(preview()).toHaveTextContent('Boss appears');
    });

    it('prefers a marker icon over its label', () => {
      renderScrubber({ markers });
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 0 });
      expect(preview()).toHaveTextContent('🎬');
    });

    it('renders a caller-supplied preview', () => {
      renderScrubber({
        renderPreview: (ms) => <span>frame {Math.round(ms / 1000)}</span>,
      });
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });
      expect(preview()).toHaveTextContent('frame 50');
    });

    it('renders nothing when there is no marker and no renderer', () => {
      renderScrubber();
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });
      expect(preview()).not.toBeInTheDocument();
    });

    it('renders nothing when the renderer opts out', () => {
      renderScrubber({ markers, renderPreview: () => null });
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 100 });
      expect(preview()).not.toBeInTheDocument();
    });
  });

  describe('keyboard', () => {
    /** One press: down and up, the way a key that is not held arrives. */
    const press = (key: string, element = screen.getByRole('slider')) => {
      fireEvent.keyDown(element, { key });
      fireEvent.keyUp(element, { key });
    };

    it.each([
      ['ArrowRight', 26_000],
      ['ArrowUp', 26_000],
      ['ArrowLeft', 24_000],
      ['ArrowDown', 24_000],
      ['PageUp', 35_000],
      ['PageDown', 15_000],
      ['Home', 0],
      ['End', 100_000],
    ])('%s seeks to %i when the key is released', (key, expected) => {
      const { onSeek } = renderScrubber();

      press(key);

      expect(onSeek).toHaveBeenCalledExactlyOnceWith(expected);
    });

    it('uses custom step sizes', () => {
      const { onSeek } = renderScrubber({ stepMs: 250, pageStepMs: 5_000 });

      press('ArrowRight');
      expect(onSeek).toHaveBeenLastCalledWith(25_250);

      press('PageUp');
      expect(onSeek).toHaveBeenLastCalledWith(30_000);
    });

    it('floors a non-positive step at one millisecond', () => {
      const { onSeek } = renderScrubber({ stepMs: 0 });

      press('ArrowRight');

      expect(onSeek).toHaveBeenCalledExactlyOnceWith(25_001);
    });

    it('clamps stepping past either end', () => {
      const { onSeek } = renderScrubber({ positionMs: 500, stepMs: 5_000 });

      press('ArrowLeft');

      expect(onSeek).toHaveBeenCalledExactlyOnceWith(0);
    });

    it('leaves unrelated keys to the page', () => {
      const { onSeek } = renderScrubber();

      const event = fireEvent.keyDown(screen.getByRole('slider'), {
        key: 'Tab',
      });

      expect(onSeek).not.toHaveBeenCalled();
      expect(event).toBe(true);
    });

    it('takes the control out of the tab order and ignores keys while disabled', () => {
      const { onSeek } = renderScrubber({ disabled: true });

      const track = screen.getByRole('slider');
      expect(track).toHaveAttribute('tabindex', '-1');
      expect(track).toHaveAttribute('aria-disabled', 'true');

      press('ArrowRight', track);
      expect(onSeek).not.toHaveBeenCalled();
    });

    it('previews a held key and seeks once when it is released', () => {
      const { onSeek, onScrub } = renderScrubber();
      const track = screen.getByRole('slider');

      // OS auto-repeat: one press, a run of keydowns, one keyup.
      fireEvent.keyDown(track, { key: 'ArrowRight' });
      for (let index = 0; index < 9; index += 1) {
        fireEvent.keyDown(track, { key: 'ArrowRight', repeat: true });
      }

      expect(onSeek).not.toHaveBeenCalled();
      expect(
        onScrub.mock.calls.map(([positionMs]) => positionMs as number)
      ).toEqual([
        26_000, 27_000, 28_000, 29_000, 30_000, 31_000, 32_000, 33_000, 34_000,
        35_000,
      ]);

      fireEvent.keyUp(track, { key: 'ArrowRight' });

      expect(onSeek).toHaveBeenCalledExactlyOnceWith(35_000);
    });

    it('accumulates repeats instead of stepping from the same position', () => {
      // The committed position is a prop, so a parent that has not re-rendered
      // yet reports the same base to every repeat in the run.
      const { onScrub } = renderScrubber();
      const track = screen.getByRole('slider');

      fireEvent.keyDown(track, { key: 'ArrowRight' });
      fireEvent.keyDown(track, { key: 'ArrowRight', repeat: true });

      expect(onScrub).toHaveBeenLastCalledWith(27_000);
    });

    it('commits the scrub when focus leaves with the key still down', () => {
      const { onSeek } = renderScrubber();
      const track = screen.getByRole('slider');

      fireEvent.keyDown(track, { key: 'ArrowRight' });
      // A key held while focus moves away delivers its keyup elsewhere.
      fireEvent.blur(track);

      expect(onSeek).toHaveBeenCalledExactlyOnceWith(26_000);
    });

    it('leaves a key released without a scrub of its own alone', () => {
      const { onSeek } = renderScrubber();

      fireEvent.keyUp(screen.getByRole('slider'), { key: 'ArrowRight' });

      expect(onSeek).not.toHaveBeenCalled();
    });

    it('steps from the committed position, not a stale preview', () => {
      const { onSeek } = renderScrubber();
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, clientX: 180 });
      fireEvent.keyDown(track, { key: 'ArrowRight' });

      expect(onSeek).toHaveBeenCalledExactlyOnceWith(26_000);
    });
  });
  describe('a second pointer', () => {
    /**
     * The move and release listeners are on the window, so a finger that never
     * touched the track reaches them. A stray release there used to commit a
     * seek to wherever that other finger happened to be.
     */
    it('neither scrubs nor commits a scrub it did not start', () => {
      const onScrub = vi.fn();
      const onSeek = vi.fn();
      render(
        <TimelineScrubber
          durationMs={100_000}
          positionMs={0}
          onScrub={onScrub}
          onSeek={onSeek}
        />
      );
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientX: 20 });
      fireEvent.pointerMove(window, { pointerId: 1, clientX: 40 });
      expect(onScrub).toHaveBeenLastCalledWith(20_000);

      fireEvent.pointerMove(window, { pointerId: 2, clientX: 180 });
      expect(onScrub).toHaveBeenLastCalledWith(20_000);

      fireEvent.pointerUp(window, { pointerId: 2 });
      expect(onSeek).not.toHaveBeenCalled();

      fireEvent.pointerUp(window, { pointerId: 1 });
      expect(onSeek).toHaveBeenCalledExactlyOnceWith(20_000);
    });

    it('does not restart a scrub already in flight', () => {
      const onScrub = vi.fn();
      const onSeek = vi.fn();
      render(
        <TimelineScrubber
          durationMs={100_000}
          positionMs={0}
          onScrub={onScrub}
          onSeek={onSeek}
        />
      );
      const track = stubTrackRect();

      fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientX: 20 });
      fireEvent.pointerDown(track, { button: 0, pointerId: 2, clientX: 180 });
      expect(onScrub).toHaveBeenLastCalledWith(10_000);

      fireEvent.pointerUp(window, { pointerId: 1 });
      expect(onSeek).toHaveBeenCalledExactlyOnceWith(10_000);
    });
    /** `Alt+Arrow` is the browser's history, not a seek. */
    it('leaves a modified arrow press to the browser', () => {
      const { onSeek, onScrub } = renderScrubber();
      const track = screen.getByRole('slider');

      const moved = !fireEvent.keyDown(track, {
        key: 'ArrowRight',
        altKey: true,
      });
      fireEvent.keyUp(track, { key: 'ArrowRight', altKey: true });

      expect(onScrub).not.toHaveBeenCalled();
      expect(onSeek).not.toHaveBeenCalled();
      expect(moved).toBe(false);
    });
  });

  it('abandons the scrub on Escape without seeking anywhere', () => {
    const { onSeek, onScrub } = renderScrubber();
    const track = stubTrackRect();

    fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientX: 160 });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 180 });
    expect(valueNow()).toBe(90_000);

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onSeek).not.toHaveBeenCalled();
    expect(valueNow()).toBe(25_000);
    expect(onScrub).toHaveBeenLastCalledWith(25_000);
  });

  it('lets go of the scrub on abort, so later pointer moves do nothing', () => {
    const { onSeek } = renderScrubber();
    const track = stubTrackRect();

    fireEvent.pointerDown(track, { button: 0, pointerId: 1, clientX: 160 });
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 40 });
    fireEvent.pointerUp(window, { pointerId: 1 });

    expect(valueNow()).toBe(25_000);
    expect(onSeek).not.toHaveBeenCalled();
  });
});

/**
 * The platform's own menu, on a control that is press-and-hold by design.
 *
 * A held press on touch and a right press on desktop both ask for it, and it
 * arrives on top of a gesture already in flight, taking the pointer and the
 * release that would have finished it.
 */
describe('the platform menu', () => {
  it('cancels the context menu the scrub would otherwise raise', () => {
    render(
      <TimelineScrubber durationMs={1000} positionMs={0} onSeek={vi.fn()} />
    );
    const track = screen.getByRole('slider');
    const menu = createEvent.contextMenu(track);

    fireEvent(track, menu);

    expect(menu.defaultPrevented).toBe(true);
  });
});

/**
 * The fill grows from the inline start, so under `dir="rtl"` the thumb moves
 * left as time moves forward and `ArrowRight` seeks backwards to follow it
 * (#336). The block arrows, the page keys and Home/End do not mirror.
 */
describe('TimelineScrubber in a right-to-left document', () => {
  afterEach(() => {
    document.documentElement.dir = 'ltr';
  });

  const press = (key: string) => {
    const track = screen.getByRole('slider');
    fireEvent.keyDown(track, { key });
    fireEvent.keyUp(track, { key });
  };

  it.each([
    ['ArrowRight', 24_000],
    ['ArrowLeft', 26_000],
    ['ArrowUp', 26_000],
    ['ArrowDown', 24_000],
    ['PageUp', 35_000],
    ['PageDown', 15_000],
    ['Home', 0],
    ['End', 100_000],
  ])('%s seeks to %i', (key, expected) => {
    document.documentElement.dir = 'rtl';
    const { onSeek } = renderScrubber();

    press(key);

    expect(onSeek).toHaveBeenCalledExactlyOnceWith(expected);
  });
});
