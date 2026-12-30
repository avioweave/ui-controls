import { useEffect, useLayoutEffect, useRef } from 'react';
import type { AudioCueInput } from '../audio/audio-cue.ts';
import type { PublishAudioCue } from '../audio/audio-cue-provider.tsx';

/**
 * One owner for the gap between proposing a change and hearing it happen.
 *
 * A cue is a claim that a thing happened, and a controlled control has not
 * made anything happen when it is clicked - it has asked. `setChecked` and
 * `onSelect` belong to the caller, and the caller is allowed to say no. It
 * says no the way #284's owners do, by leaving its value exactly where it
 * was, so a control that sounds on the click sounds for a change that never
 * arrived. The switch stays off and the player hears it turn on, and of the
 * two the sound is the one they believe.
 *
 * So an interaction records an intent rather than publishing one. The commit
 * that follows decides:
 *
 *   - the owned value moved, and the intent is published;
 *   - it did not move, and the intent is dropped, silently, because silence
 *     is what a refused change sounds like.
 *
 * The publish runs in a layout effect, and no test separates that from a
 * passive one: React 19.2 flushes a discrete event's render, commit and
 * passive effects inside the same microtask checkpoint, so both kinds publish
 * before any task - the backstop's timer, or a `MessageChannel` message posted
 * from the handler - gets a turn (#419). The layout effect is kept because it
 * makes the ordering a property of the commit rather than of that flush, which
 * is a scheduling detail React does not document.
 *
 * The backstop exists because the loudest refusal is the one that does not
 * re-render at all: an owner whose handler looks at the request and returns
 * commits nothing, so there is no commit to drop the intent in. A task-tick
 * timer expires it instead, and a stale intent cannot survive to be published
 * against some unrelated change minutes later.
 *
 * The cost of that timer is deliberate: an owner that accepts asynchronously -
 * a round trip, a confirmation dialog - lands its change long after the tick
 * and is silent. A cue that arrives 300ms after the click is describing
 * something other than the click, and wants a name of its own rather than
 * this one arriving late.
 */
export function useCommittedCue<T>(
  value: T,
  publish: PublishAudioCue
): (cue: AudioCueInput) => void {
  const seen = useRef(value);
  const pending = useRef<AudioCueInput | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useLayoutEffect(() => {
    if (Object.is(seen.current, value)) return;
    seen.current = value;

    const cue = pending.current;
    if (cue === null) return;
    pending.current = null;
    publish(cue);
  });

  useEffect(() => () => clearTimeout(timer.current), []);

  return (cue: AudioCueInput) => {
    pending.current = cue;
    // One armed expiry at a time: the intent this proposal replaces is gone,
    // so its expiry has nothing left to expire, and leaving it armed would
    // time the new intent off the older click's clock. The publish path needs
    // no clear of its own - it nulls `pending` on the line above, which is the
    // timer body's whole effect (#422).
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      pending.current = null;
    }, 0);
  };
}
