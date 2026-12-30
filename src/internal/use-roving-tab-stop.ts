import { useState } from 'react';

/**
 * Where a composite's single tab stop currently sits.
 *
 * A grid, a toolbar or a tab strip is one stop in the tab order: arrow keys
 * move focus inside it, `Tab` leaves it. Honouring the first half without the
 * second is what leaves the tab stop behind — the arrow keys move focus, the
 * rendered `tabIndex` does not follow, and the next time the user tabs back in
 * they land wherever the component was rendered thinking they were.
 *
 * The value the tab stop is derived from has to be written by whatever moves
 * focus. `props.activeId` is not: `TabBar` and `ToggleGroup` activate
 * manually, so arrowing moves focus without selecting anything, and hanging
 * the tab stop on the selection means it never moves. A map index is not
 * either — `RadialMenu` pinned it to the first enabled item forever.
 *
 * `preferredId` is where the tab stop belongs before the user has focused
 * anything: the selected tab, the first enabled slot. Once they have, focus
 * wins. When `preferredId` changes underneath — an owner selecting a different
 * tab programmatically — the remembered position is dropped, because the
 * caller has just said where the stop belongs.
 */
export function useRovingTabStop(preferredId: string | null) {
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [seenPreferredId, setSeenPreferredId] = useState(preferredId);

  // Reconciled while rendering rather than in an effect, so the tab stop is
  // never wrong in a committed frame. See `use-owned-draft.ts` for the same
  // shape and `check:controlled-echo` for why the effect form is a defect.
  if (preferredId !== seenPreferredId) {
    setSeenPreferredId(preferredId);
    setFocusedId(null);
    return { rovingId: preferredId, onItemFocus: setFocusedId };
  }

  return { rovingId: focusedId ?? preferredId, onItemFocus: setFocusedId };
}
