import { useEffect, useRef, useState } from 'react';

/**
 * One owner for the text a field shows while someone else owns its value.
 *
 * A field with a `value` and a `setValue` does not own what it displays. It
 * needs a draft anyway - `1.` and `-` and an empty box are all states a number
 * passes through on the way to being typed, and none of them is a number - so
 * for the length of an edit there are two copies of one value and the field is
 * holding the one on screen.
 *
 * Reconciling only when the owner's value *changes* is the trap. That is the
 * commit where the two agree; the commit that matters is the one where the
 * owner looked at the proposal and did something else with it. An owner that
 * clamps `59` back to the `5` it already held, snaps a coordinate to a grid, or
 * refuses the edit outright never changes its value, so a value-gated resync
 * never runs and the field goes on showing a number nobody holds.
 *
 * So this runs every commit. `keep` is what stops it from being useless: a
 * draft that is an unfinished edit, or that already means the owner's value,
 * stays exactly as typed - otherwise the field rewrites `1.50` to `1.5` under
 * the cursor and eats the character after a decimal point.
 */
export function useOwnedDraft<T>(
  value: T,
  format: (value: T) => string,
  keep: (draft: string, value: T) => boolean
): [string, (draft: string) => void] {
  const [draft, setDraft] = useState(() => format(value));
  // The effect needs the draft as it is at the commit it runs in, and listing
  // it as a dependency would be the value-gating this exists to avoid.
  const draftRef = useRef(draft);
  const keepRef = useRef(keep);
  const formatRef = useRef(format);
  draftRef.current = draft;
  keepRef.current = keep;
  formatRef.current = format;

  useEffect(() => {
    if (keepRef.current(draftRef.current, value)) return;

    const next = formatRef.current(value);
    if (next === draftRef.current) return;
    draftRef.current = next;
    setDraft(next);
  });

  return [
    draft,
    (next: string) => {
      draftRef.current = next;
      setDraft(next);
    },
  ];
}

/**
 * The `keep` a number field wants: a draft still being typed, or one that
 * already means the number the owner holds.
 *
 * An empty box, a lone `-` and a bare `1e` are all states a number passes
 * through, and none of them is the owner disagreeing with anybody. `1.50` and
 * `1.5` are the same number, so the trailing zero survives the commit that
 * would otherwise rewrite it.
 */
export function keepNumberDraft(draft: string, value: number): boolean {
  return (
    draft.trim() === '' ||
    !Number.isFinite(Number(draft)) ||
    Number(draft) === value
  );
}

/** The same question for a field whose value is text as typed. */
export function keepTextDraft(draft: string, value: string): boolean {
  return draft === '' || draft === value;
}
