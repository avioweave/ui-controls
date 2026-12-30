/**
 * What Tab can reach, as a selector.
 *
 * One home for the answer, so the callers that filter it cannot drift from
 * each other: `trappableElements` builds a layer's Tab order from it, and a
 * second copy is a second answer to "what can the keyboard get to", which is
 * the question both #332 and #334 turned out to be about. `Popover` is not a
 * caller - it returns the ring by save-and-restore through `useReturnedFocus`
 * rather than by searching for a trigger, which is the better design and the
 * reason the second caller does not exist yet.
 *
 * It is deliberately the cheap approximation rather than the true one: it does
 * not know about `visibility`, `display`, a collapsed `<details>`, or a
 * `contenteditable` host. Callers filter what they can see - `hidden`,
 * `aria-hidden`, `inert` - because those are attributes, and layout is not.
 */
export const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
