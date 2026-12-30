/**
 * Hold Tab inside one layer.
 *
 * Shared rather than copied because the interesting half is the query, not the
 * wrap. A nested layer renders inside its parent's subtree, so the parent's
 * `querySelectorAll` finds the child's controls too, and offering them walks
 * focus out of the layer on top and into the one behind it - which is the one
 * thing `aria-modal` promises cannot happen.
 *
 * Works for any layer, not only a dialog. `trappableElements` used to ask
 * `element.closest('[role="dialog"]') === layer`, which is a question only a
 * dialog can answer yes to: for a menu or a listbox `closest` returns `null` or
 * some ancestor, never `layer`, so the filter emptied the layer and the empty
 * branch below swallowed every Tab in both directions (#332).
 */
import { focusTrapsInside } from './dismiss-stack.ts';
import { FOCUSABLE_SELECTOR } from './focusable-selector.ts';

/**
 * Everything Tab should reach inside `layer`, and nothing a nested trap owns.
 *
 * The boundary is the dismiss stack rather than a role, because trapping is
 * what makes a nested layer a boundary - see `focusTrapsInside`. An unregistered
 * layer excludes nothing, which offers a few controls too many rather than
 * none at all; the other direction is a keyboard that has stopped working.
 *
 * `inert` is checked on ancestors rather than on the element, because that is
 * how the attribute works - it makes a subtree non-interactive, and a browser
 * skips the whole thing. `hidden` and `aria-hidden` above stay element-local:
 * they are what this filter has always asked, and widening them is a separate
 * argument. A closed `Popover` is the case that needs it (#334).
 */
export function trappableElements(layer: HTMLElement) {
  const nested = focusTrapsInside(layer);

  return [...layer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
    (element) =>
      !element.hasAttribute('hidden') &&
      element.getAttribute('aria-hidden') !== 'true' &&
      element.closest('[inert]') === null &&
      !nested.some((one) => one.contains(element))
  );
}

/**
 * Wrap a Tab press that would leave `layer`.
 *
 * Returns nothing: the decision the caller cares about - whether this layer is
 * the one holding the ring - is asked before calling, because only the caller
 * knows its own place on the dismiss stack.
 */
export function trapTabFocus(event: KeyboardEvent, layer: HTMLElement) {
  const focusable = trappableElements(layer);

  // An empty layer still has to keep the ring, or Tab leaves a modal that has
  // nothing to offer and there is no way back in.
  if (focusable.length === 0) {
    event.preventDefault();
    return;
  }

  const first = focusable[0]!;
  const last = focusable[focusable.length - 1]!;
  const active = document.activeElement;

  if (event.shiftKey) {
    if (active === first || !layer.contains(active)) {
      event.preventDefault();
      last.focus();
    }
    return;
  }

  if (active === last) {
    event.preventDefault();
    first.focus();
  }
}
