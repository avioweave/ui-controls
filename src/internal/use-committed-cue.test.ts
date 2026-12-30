import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createElement, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AudioCueInput } from '../audio/audio-cue.ts';
import { useCommittedCue } from './use-committed-cue.ts';

function button(label: string, onClick: () => void) {
  return createElement(
    'button',
    { type: 'button', onClick, key: label },
    label
  );
}

/**
 * An owner that either agrees or refuses, and a control that proposes one cue.
 * `accept` is what the owner does with the request, so a test can be exactly
 * as obstinate as a real caller.
 */
function Harness(props: {
  publish: (cue: AudioCueInput) => void;
  accept: boolean;
}) {
  const [value, setValue] = useState(0);
  const [unrelated, setUnrelated] = useState(0);
  const propose = useCommittedCue(value, props.publish);

  return createElement('div', null, [
    button('propose', () => {
      propose({ name: 'ui.press' });
      if (props.accept) setValue((v) => v + 1);
    }),
    button('move it', () => setValue((v) => v + 1)),
    button('nudge', () => setUnrelated((v) => v + 1)),
    createElement('output', { key: 'out' }, value),
    createElement('data', { key: 'unrelated', value: unrelated }),
  ]);
}

afterEach(() => {
  vi.useRealTimers();
});

describe('useCommittedCue', () => {
  it('publishes the intent once the owned value moves', async () => {
    const publish = vi.fn();
    render(createElement(Harness, { publish, accept: true }));

    await userEvent.click(screen.getByText('propose'));

    expect(publish).toHaveBeenCalledExactlyOnceWith({ name: 'ui.press' });
  });

  it('drops the intent when the owner holds its value', async () => {
    const publish = vi.fn();
    render(createElement(Harness, { publish, accept: false }));

    await userEvent.click(screen.getByText('propose'));

    expect(publish).not.toHaveBeenCalled();
  });

  it('says nothing about a change nobody proposed', async () => {
    const publish = vi.fn();
    render(createElement(Harness, { publish, accept: false }));

    await userEvent.click(screen.getByText('move it'));

    expect(screen.getByRole('status').textContent).toBe('1');
    expect(publish).not.toHaveBeenCalled();
  });

  it('expires an intent the owner never answered', () => {
    vi.useFakeTimers();
    const publish = vi.fn();
    render(createElement(Harness, { publish, accept: false }));

    // The refusal that commits nothing at all: the handler looked at the
    // request and returned, so there is no commit to drop the intent in.
    fireEvent.click(screen.getByText('propose'));
    act(() => {
      // Advance by the backstop's own delay rather than draining the queue:
      // `runAllTimers` fires a timer of any length, so it holds "expires
      // eventually" where the comment on the hook promises a task tick.
      vi.advanceTimersByTime(0);
    });

    // Later, the same value moves for reasons of its own.
    fireEvent.click(screen.getByText('move it'));

    expect(screen.getByRole('status').textContent).toBe('1');
    expect(publish).not.toHaveBeenCalled();
  });

  it('arms one expiry per proposal rather than stacking them', () => {
    vi.useFakeTimers();
    const publish = vi.fn();
    render(createElement(Harness, { publish, accept: false }));

    fireEvent.click(screen.getByText('propose'));
    expect(vi.getTimerCount()).toBe(1);

    // The second proposal replaces the first intent, so the first intent's
    // expiry has nothing left to expire. Left armed, the number of pending
    // expiries becomes a function of how often the control is clicked, and
    // the surviving intent is timed off the older click's clock.
    fireEvent.click(screen.getByText('propose'));
    expect(vi.getTimerCount()).toBe(1);

    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('replaces an unanswered intent rather than queueing it', async () => {
    const publish = vi.fn();
    function TwoCues() {
      const [value, setValue] = useState(0);
      const propose = useCommittedCue(value, publish);
      return createElement('div', null, [
        button('first', () => propose({ name: 'ui.first' })),
        button('second', () => {
          propose({ name: 'ui.second' });
          setValue((v) => v + 1);
        }),
      ]);
    }
    render(createElement(TwoCues));

    await userEvent.click(screen.getByText('first'));
    await userEvent.click(screen.getByText('second'));

    expect(publish).toHaveBeenCalledExactlyOnceWith({ name: 'ui.second' });
  });

  it('publishes through the publisher current at the commit', async () => {
    const stale = vi.fn();
    const fresh = vi.fn();
    function SwappingPublisher() {
      const [value, setValue] = useState(0);
      const [publish, setPublish] = useState(() => stale);
      const propose = useCommittedCue(value, publish);
      return button('propose', () => {
        propose({ name: 'ui.press' });
        setPublish(() => fresh);
        setValue((v) => v + 1);
      });
    }
    render(createElement(SwappingPublisher));

    await userEvent.click(screen.getByText('propose'));

    expect(stale).not.toHaveBeenCalled();
    expect(fresh).toHaveBeenCalledExactlyOnceWith({ name: 'ui.press' });
  });

  it('stays silent when an unrelated rerender lands before the owner answers', () => {
    vi.useFakeTimers();
    const publish = vi.fn();
    render(createElement(Harness, { publish, accept: false }));

    // The intent is still pending - the backstop has not ticked - and the
    // control rerenders for a reason of its own. The owned value did not
    // move, so nothing happened, so there is nothing to sound.
    fireEvent.click(screen.getByText('propose'));
    fireEvent.click(screen.getByText('nudge'));

    expect(publish).not.toHaveBeenCalled();
  });

  it('publishes an accepted intent once, not again on the next change', () => {
    const publish = vi.fn();
    render(createElement(Harness, { publish, accept: true }));

    // No await between the two: the backstop never runs, so the second
    // publish - if there is one - is the intent being reused rather than a
    // stale one surviving.
    fireEvent.click(screen.getByText('propose'));
    fireEvent.click(screen.getByText('move it'));

    expect(screen.getByRole('status').textContent).toBe('2');
    expect(publish).toHaveBeenCalledExactlyOnceWith({ name: 'ui.press' });
  });
});
