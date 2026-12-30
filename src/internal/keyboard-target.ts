/**
 * Where a key press landed, and whether it was still being composed.
 *
 * `hasCommandModifier` answers *was this press aimed past you*, at the browser
 * or the OS. These two answer the other question nothing in this package was
 * asking: *was this press aimed at a text field*. A control that binds a bare
 * character on `window` cannot tell the player pressing `r` for an ability
 * from the same player typing `r` into a `SearchField` on the same page - and
 * most of these handlers call `preventDefault()`, so the letter does not reach
 * the field either.
 *
 * The two predicates are deliberately not one. A keybind must stand down for
 * a text target; a dismissal must not, because `Escape` closing a dialog while
 * focus sits in that dialog's own input is the correct behaviour. What a
 * dismissal must stand down for is a composition.
 */

/**
 * `<input>` types that produce text a caret moves through.
 *
 * `checkbox`, `radio`, `range`, `color`, `file` and the button types are
 * absent on purpose: `DirectionPad`'s arrows should keep working with a slider
 * focused, and a keybind is not competing with anything on a checkbox. An
 * `<input>` with no `type` attribute is a text input, so the default matters.
 */
const TEXT_ENTRY_INPUT_TYPES = new Set([
  'text',
  'search',
  'number',
  'email',
  'password',
  'tel',
  'url',
  'date',
  'datetime-local',
  'month',
  'time',
  'week',
]);

/**
 * Whether `event` was delivered to somewhere the user types.
 *
 * Reads the target rather than `document.activeElement` because a key press is
 * always dispatched at the focused element, and a listener on `window` sees it
 * on the way past.
 */
export function isTextEntryTarget(event: { target: EventTarget | null }) {
  const target = event.target;
  if (target === null || !(typeof target === 'object')) return false;

  const element = target as Partial<HTMLElement> & {
    tagName?: string;
    type?: string;
  };
  if (element.isContentEditable === true) return true;

  const tagName = element.tagName;
  if (typeof tagName !== 'string') return false;

  if (tagName === 'TEXTAREA') return true;
  if (tagName !== 'INPUT') return false;

  // `HTMLInputElement.type` is normalised to lower case by the DOM and falls
  // back to `text` when the attribute is missing or unrecognised, but a plain
  // object in a test may carry neither.
  const type = element.type;
  if (type === undefined) return true;
  return TEXT_ENTRY_INPUT_TYPES.has(type.toLowerCase());
}

/**
 * Whether `event` is part of an in-progress IME composition.
 *
 * While a candidate window is open the browser still delivers `keydown`, and
 * `Enter` means *commit this candidate* while `Escape` means *cancel it*. A
 * handler that reads those as *submit* and *close* takes the press the IME was
 * about to use. `keyCode === 229` is the older engines' way of saying the same
 * thing, and it is checked because `isComposing` is absent there rather than
 * false.
 */
export function isComposingKeyEvent(event: {
  isComposing?: boolean;
  keyCode?: number;
}) {
  return event.isComposing === true || event.keyCode === 229;
}
