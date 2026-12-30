/**
 * Whether a key press carries a modifier that belongs to somebody else.
 *
 * A control that matches `event.key` and stops there cannot tell `R` from
 * `Ctrl+R`, because `key` is the character produced and the modifier lives on
 * its own flag. Every keyboard handler in this package was written that way,
 * and most of them call `preventDefault()` — so an `ActionBar` with a slot
 * keybound to `r` did not merely also fire on `Ctrl+R`, it cancelled the
 * reload. `Alt+ArrowLeft` is the browser's Back and every arrow-key control
 * here ate it.
 *
 * `Shift` is deliberately not one of these. A dialog's focus trap exists to
 * handle `Shift+Tab`, and a caller may keybind `?`, which cannot be typed
 * without it — treating `Shift` as somebody else's modifier would break both.
 * `Ctrl`, `Meta` and `Alt` are the three that mean *this press was aimed past
 * you*.
 */
export function hasCommandModifier(event: {
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}) {
  return event.ctrlKey || event.metaKey || event.altKey;
}
