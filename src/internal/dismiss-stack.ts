/**
 * Ownership of the things a layer borrows while it is open.
 *
 * There is one `document.body`, one window key stream, and one focus ring, and
 * a layer inside a layer is ordinary in game UI - a settings panel that opens a
 * confirm-quit, an inventory that opens an item detail, a context menu opened
 * from inside either. Each instance taking those for itself is only correct
 * while there is exactly one instance.
 *
 * Save-and-restore is the specific thing that breaks. The second modal reads
 * `overflow: hidden` - the value the first one wrote - and puts *that* back on
 * close, leaving the page locked with nothing open. A refcount fixes it because
 * it records the value from before any owner existed, not the value the
 * previous owner happened to leave.
 *
 * Escape breaks the same way for a layer that locks nothing. Every open
 * popover, context menu and dialog answers the same key press, so one Escape
 * dismisses the whole stack unless each of them first asks whether it is the
 * one the user is looking at. That question has one answer, so it is asked
 * here rather than once per control.
 */

type DismissHandle = {
  /** Whether this layer is the one the user is looking at. */
  isTopmost(): boolean;
  /**
   * Whether this layer is the frontmost of the layers that trap focus.
   *
   * Trapping is not dismissal. A popover open inside a dialog takes Escape
   * from the dialog, but it holds no focus ring of its own - the dialog behind
   * it must go on trapping Tab, or focus walks out of the modal while the
   * popover is up.
   */
  isTopmostTrap(): boolean;
  /** Releases what was taken. Safe to call more than once. */
  release(): void;
};

type Owner = {
  element: HTMLElement;
  /** Whether this layer holds the focus ring while it is open. */
  trapsFocus: boolean;
};

const owners: Owner[] = [];
let lockDepth = 0;
let overflowBeforeAnyLock = '';

/**
 * Which open layer is on top.
 *
 * Mount order cannot answer this. React runs child effects before parent ones,
 * so a nested dialog registers *before* the dialog containing it, while two
 * dialogs opened one after another register in the order they opened - the two
 * cases disagree about which end of a push-order stack is the top.
 *
 * The DOM does not disagree, and one comparison answers both cases. An
 * element never precedes its own descendants in document order, so "last in
 * document order" already puts a nested layer in front of the one containing
 * it - `compareDocumentPosition` reports a descendant as `CONTAINED_BY |
 * FOLLOWING`, not as preceding. Filtering ancestors out first would be a
 * second spelling of the same fact.
 */
function topmostOf(pool: readonly Owner[]): HTMLElement | null {
  return pool.reduce<HTMLElement | null>(
    (best, owner) =>
      best === null ||
      (best.compareDocumentPosition(owner.element) &
        Node.DOCUMENT_POSITION_FOLLOWING) !==
        0
        ? owner.element
        : best,
    null
  );
}

/**
 * Takes a place on the dismissal stack.
 *
 * `lockScroll` is by depth rather than by instance: the first entry remembers
 * what `overflow` was before any layer existed, and only the last exit puts it
 * back. A layer that does not lock scrolling never touches the depth, so a
 * popover opening inside a dialog cannot unlock the page when it closes.
 */
export function enterDismissable(
  element: HTMLElement,
  options: { lockScroll?: boolean; trapsFocus?: boolean } = {}
): DismissHandle {
  const owner: Owner = { element, trapsFocus: options.trapsFocus ?? false };
  owners.push(owner);

  const locks = options.lockScroll ?? false;
  if (locks) {
    if (lockDepth === 0) {
      overflowBeforeAnyLock = document.body.style.overflow;
    }
    lockDepth += 1;
    document.body.style.overflow = 'hidden';
  }

  let released = false;

  return {
    isTopmost: () => topmostOf(owners) === element,
    isTopmostTrap: () =>
      topmostOf(owners.filter((one) => one.trapsFocus)) === element,
    release: () => {
      if (released) return;
      released = true;

      const at = owners.lastIndexOf(owner);
      if (at !== -1) owners.splice(at, 1);

      if (!locks) return;

      lockDepth = Math.max(0, lockDepth - 1);
      if (lockDepth === 0) {
        document.body.style.overflow = overflowBeforeAnyLock;
      }
    },
  };
}

/**
 * The registered layers inside `layer` that hold a focus ring of their own.
 *
 * A nested layer renders in its parent's subtree, so the parent's
 * `querySelectorAll` finds its controls too - but only a layer that traps is a
 * boundary. A popover or a context menu open inside a dialog holds no ring, so
 * its controls belong to the dialog's Tab order; a nested dialog holds its own,
 * so offering its controls would walk focus behind the layer on top. That is
 * the same `trapsFocus` question `isTopmostTrap` asks, which is why it is asked
 * of the stack rather than of the role a layer happens to use - `role` is a
 * fact about the markup, and this is a fact about ownership.
 */
export function focusTrapsInside(layer: HTMLElement): HTMLElement[] {
  return owners
    .filter((one) => one.trapsFocus && one.element !== layer)
    .map((one) => one.element)
    .filter((element) => layer.contains(element));
}

/** A modal layer: it locks page scrolling and holds the focus ring. */
export function enterModal(element: HTMLElement): DismissHandle {
  return enterDismissable(element, { lockScroll: true, trapsFocus: true });
}

/** Test seam: forgets every owner. Not exported from the package. */
export function resetDismissStack() {
  owners.length = 0;
  lockDepth = 0;
  overflowBeforeAnyLock = '';
}
