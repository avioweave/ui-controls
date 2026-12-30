import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  enterDismissable,
  enterModal,
  focusTrapsInside,
  resetDismissStack,
} from './dismiss-stack.ts';

function element(parent: HTMLElement = document.body) {
  const node = document.createElement('div');

  parent.appendChild(node);
  return node;
}

beforeEach(() => {
  resetDismissStack();
  document.body.replaceChildren();
  document.body.style.overflow = '';
});

afterEach(() => {
  resetDismissStack();
  document.body.replaceChildren();
  document.body.style.overflow = '';
});

describe('enterModal', () => {
  it('locks scrolling on the first entry', () => {
    enterModal(element());

    expect(document.body.style.overflow).toBe('hidden');
  });

  it('restores what was there before any modal opened, not what the last one wrote', () => {
    document.body.style.overflow = 'scroll';

    const first = enterModal(element());
    const second = enterModal(element());

    // The second owner arrived to find 'hidden'. Restoring that is the bug.
    second.release();
    expect(document.body.style.overflow).toBe('hidden');

    first.release();
    expect(document.body.style.overflow).toBe('scroll');
  });

  it('keeps the lock while any owner is left, whichever order they leave in', () => {
    document.body.style.overflow = 'auto';

    const first = enterModal(element());
    const second = enterModal(element());

    first.release();
    expect(document.body.style.overflow).toBe('hidden');

    second.release();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('releases once however many times it is called', () => {
    document.body.style.overflow = 'scroll';

    const first = enterModal(element());
    const second = enterModal(element());

    second.release();
    second.release();
    second.release();

    // A release that decremented three times would unlock with `first` still open.
    expect(document.body.style.overflow).toBe('hidden');

    first.release();
    expect(document.body.style.overflow).toBe('scroll');
  });

  it('is topmost when it is the only owner', () => {
    const only = enterModal(element());

    expect(only.isTopmost()).toBe(true);
  });

  it('puts a nested owner on top of the one containing it', () => {
    const outerNode = element();
    const innerNode = element(outerNode);

    // React runs child effects first, so the inner one registers first. Mount
    // order is exactly the thing that cannot answer this.
    const inner = enterModal(innerNode);
    const outer = enterModal(outerNode);

    expect(inner.isTopmost()).toBe(true);
    expect(outer.isTopmost()).toBe(false);
  });

  it('puts the later of two siblings on top', () => {
    const first = enterModal(element());
    const second = enterModal(element());

    expect(second.isTopmost()).toBe(true);
    expect(first.isTopmost()).toBe(false);
  });

  it('hands the top back when the owner above it leaves', () => {
    const first = enterModal(element());
    const second = enterModal(element());

    second.release();

    expect(first.isTopmost()).toBe(true);
  });

  it('leaves a released owner off the top', () => {
    const only = enterModal(element());

    only.release();

    expect(only.isTopmost()).toBe(false);
  });
});

describe('resetDismissStack', () => {
  it('forgets every owner', () => {
    const only = enterModal(element());

    resetDismissStack();

    expect(only.isTopmost()).toBe(false);
  });

  it('lets the next entry capture the value it finds', () => {
    enterModal(element());
    resetDismissStack();
    document.body.style.overflow = 'scroll';

    const next = enterModal(element());
    next.release();

    expect(document.body.style.overflow).toBe('scroll');
  });
});

describe('enterDismissable', () => {
  it('leaves scrolling alone for a layer that locks nothing', () => {
    document.body.style.overflow = 'scroll';

    enterDismissable(element());

    expect(document.body.style.overflow).toBe('scroll');
  });

  it('does not unlock the page when a non-locking layer inside a modal closes', () => {
    document.body.style.overflow = 'scroll';
    const dialog = element();
    enterModal(dialog);

    const popover = enterDismissable(element(dialog));
    popover.release();

    // The popover never took the lock, so it cannot give it back.
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('puts a non-locking layer on top of the modal containing it', () => {
    const dialog = element();
    const modal = enterModal(dialog);
    const menu = enterDismissable(element(dialog));

    expect(menu.isTopmost()).toBe(true);
    expect(modal.isTopmost()).toBe(false);
  });

  it('leaves the modal trapping focus while a layer above it is open', () => {
    const dialog = element();
    const modal = enterModal(dialog);
    enterDismissable(element(dialog));

    // Dismissal and trapping are different questions: the popover is on top,
    // and it holds no focus ring, so the dialog must go on holding one.
    expect(modal.isTopmostTrap()).toBe(true);
  });

  it('hands the trap to a nested modal, not to a layer between them', () => {
    const outerNode = element();
    const innerNode = element(outerNode);
    const inner = enterModal(innerNode);
    const outer = enterModal(outerNode);
    enterDismissable(element(innerNode));

    expect(inner.isTopmostTrap()).toBe(true);
    expect(outer.isTopmostTrap()).toBe(false);
  });

  it('gives no layer the trap when none of them takes one', () => {
    const only = enterDismissable(element());

    expect(only.isTopmost()).toBe(true);
    expect(only.isTopmostTrap()).toBe(false);
  });

  it('keeps two entries on the same element apart', () => {
    const node = element();
    const first = enterDismissable(node);
    const second = enterDismissable(node);

    first.release();

    // The second entry is still registered; releasing the first must not have
    // spliced it out by matching on the element.
    expect(second.isTopmost()).toBe(true);
  });
});

describe('focusTrapsInside', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    resetDismissStack();
  });

  afterEach(() => {
    resetDismissStack();
  });

  it('finds a nested layer that holds a ring', () => {
    const layer = element();
    const nested = element(layer);

    enterDismissable(layer, { trapsFocus: true });
    enterModal(nested);

    expect(focusTrapsInside(layer)).toEqual([nested]);
  });

  it('leaves out a nested layer that holds none', () => {
    // A popover takes Escape without taking the ring, so it is not a boundary
    // - the layer behind it is still the one offering Tab its controls.
    const layer = element();
    const nested = element(layer);

    enterDismissable(layer, { trapsFocus: true });
    enterDismissable(nested);

    expect(focusTrapsInside(layer)).toEqual([]);
  });

  it('leaves out the layer itself', () => {
    // `contains` is true of an element for itself, so a layer that traps would
    // otherwise bound away every control it owns.
    const layer = element();

    enterModal(layer);

    expect(focusTrapsInside(layer)).toEqual([]);
  });

  it('leaves out a trap that is not inside the layer', () => {
    const layer = element();
    const sibling = element();

    enterModal(layer);
    enterModal(sibling);

    expect(focusTrapsInside(layer)).toEqual([]);
  });

  it('forgets a nested trap once it is released', () => {
    const layer = element();
    const nested = element(layer);

    enterDismissable(layer, { trapsFocus: true });
    const trap = enterModal(nested);
    trap.release();

    expect(focusTrapsInside(layer)).toEqual([]);
  });
});
