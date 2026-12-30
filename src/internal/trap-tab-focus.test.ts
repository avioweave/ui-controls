import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { enterDismissable, resetDismissStack } from './dismiss-stack.ts';
import { trapTabFocus, trappableElements } from './trap-tab-focus.ts';

// The role is a parameter because it used to be the filter. Every case here
// built its fixture through a hardcoded `role="dialog"`, which is why a suite
// that was green could not tell "works" from "works only for dialogs" (#332).
function layerWith(html: string, role = 'dialog') {
  document.body.innerHTML = `<button id="outside">outside</button><div id="layer" role="${role}">${html}</div>`;
  const layer = document.querySelector<HTMLElement>('#layer')!;
  enterDismissable(layer, { trapsFocus: true });
  return layer;
}

afterEach(() => {
  resetDismissStack();
  document.body.replaceChildren();
});

const tab = (shiftKey = false) => {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    shiftKey,
    cancelable: true,
  });
  return event;
};

describe('trappableElements', () => {
  it('leaves a nested layer its own controls', () => {
    // The whole point of the filter. A nested dialog renders inside this one's
    // subtree, so offering its buttons walks focus out of the layer on top.
    const layer = layerWith(
      '<button id="mine">mine</button><div id="nested" role="dialog"><button id="theirs">theirs</button></div>'
    );
    enterDismissable(document.querySelector<HTMLElement>('#nested')!, {
      trapsFocus: true,
    });

    expect(trappableElements(layer).map((one) => one.id)).toEqual(['mine']);
  });

  it('offers the controls of a layer that is not a dialog', () => {
    // The bug. `closest('[role="dialog"]')` is a question only a dialog can
    // answer yes to, so a menu or a listbox filtered itself down to nothing
    // and `trapTabFocus` swallowed every press.
    const layer = layerWith(
      '<button id="a">a</button><button id="b">b</button>',
      'menu'
    );

    expect(trappableElements(layer).map((one) => one.id)).toEqual(['a', 'b']);
  });

  it('leaves an inert subtree out of the order', () => {
    // `inert` is the DOM saying a subtree is not interactive, and it is
    // inherited - so the question is asked of ancestors, unlike `hidden` and
    // `aria-hidden` beside it. A closed `Popover` is the case (#334): it stays
    // mounted so it can fade, and without this its controls are Tab stops the
    // user cannot see.
    const layer = layerWith(
      '<button id="mine">mine</button>' +
        '<div inert><button id="shut">shut</button></div>'
    );

    expect(trappableElements(layer).map((one) => one.id)).toEqual(['mine']);
  });

  it('offers the same subtree once it is no longer inert', () => {
    // The other half, because the first case passes just as well against a
    // filter that drops every nested div. The attribute is what decides.
    const layer = layerWith(
      '<button id="mine">mine</button>' +
        '<div><button id="open">open</button></div>'
    );

    expect(trappableElements(layer).map((one) => one.id)).toEqual([
      'mine',
      'open',
    ]);
  });

  it('bounds a nested trap that is not a dialog either', () => {
    // The same fact from the other side: the boundary is the trap, so a nested
    // menu that holds its own ring is one whatever its role says.
    const layer = layerWith(
      '<button id="mine">mine</button><div id="nested" role="menu"><button id="theirs">theirs</button></div>'
    );
    enterDismissable(document.querySelector<HTMLElement>('#nested')!, {
      trapsFocus: true,
    });

    expect(trappableElements(layer).map((one) => one.id)).toEqual(['mine']);
  });

  it('keeps a nested layer that holds no ring in the parent order', () => {
    // A popover is `role="dialog"` and registers, but it does not trap - the
    // dismiss stack says the dialog behind it goes on holding the ring, and a
    // ring that skips the open popover cannot reach what the user just opened.
    const layer = layerWith(
      '<button id="mine">mine</button><div id="nested" role="dialog"><button id="theirs">theirs</button></div>'
    );
    enterDismissable(document.querySelector<HTMLElement>('#nested')!);

    expect(trappableElements(layer).map((one) => one.id)).toEqual([
      'mine',
      'theirs',
    ]);
  });

  it('treats an unregistered descendant as part of the layer', () => {
    // Markup that merely looks like a layer owns nothing. Erring this way
    // offers a control too many; erring the other way is a frozen keyboard.
    const layer = layerWith(
      '<button id="mine">mine</button><div role="dialog"><button id="theirs">theirs</button></div>'
    );

    expect(trappableElements(layer).map((one) => one.id)).toEqual([
      'mine',
      'theirs',
    ]);
  });

  it('skips what is hidden from anyone who could reach it', () => {
    const layer = layerWith(
      '<button id="a">a</button><button hidden>b</button><button aria-hidden="true">c</button><button disabled>d</button><span tabindex="-1">e</span>'
    );

    expect(trappableElements(layer).map((one) => one.id)).toEqual(['a']);
  });

  it('counts anything a positive tabindex put in the order', () => {
    const layer = layerWith('<span tabindex="0" id="a">a</span>');

    expect(trappableElements(layer)).toHaveLength(1);
  });
});

describe('trapTabFocus', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('moves Tab through a layer that is not a dialog', () => {
    // The reported symptom rather than the cause: three presses, none of them
    // followed, focus stuck on whatever the layer focused, no way out but
    // Escape. Asserted in both directions because the freeze was in both.
    const layer = layerWith(
      '<button id="a">a</button><button id="b">b</button>',
      'menu'
    );
    document.querySelector<HTMLElement>('#a')!.focus();

    const forward = tab();
    trapTabFocus(forward, layer);
    expect(forward.defaultPrevented).toBe(false);

    document.querySelector<HTMLElement>('#b')!.focus();
    const back = tab(true);
    trapTabFocus(back, layer);
    expect(back.defaultPrevented).toBe(false);
    expect(document.activeElement?.id).toBe('b');
  });

  it('wraps the last back to the first', () => {
    const layer = layerWith(
      '<button id="a">a</button><button id="b">b</button>'
    );
    document.querySelector<HTMLElement>('#b')!.focus();

    const event = tab();
    trapTabFocus(event, layer);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement?.id).toBe('a');
  });

  it('leaves a press in the middle of the layer alone', () => {
    // Only the ends of the order need holding; wrapping every press would
    // stop Tab moving inside the layer at all.
    const layer = layerWith(
      '<button id="a">a</button><button id="b">b</button><button id="c">c</button>'
    );
    document.querySelector<HTMLElement>('#a')!.focus();

    const event = tab();
    trapTabFocus(event, layer);

    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement?.id).toBe('a');
  });

  it('wraps the first back to the last on shift', () => {
    const layer = layerWith(
      '<button id="a">a</button><button id="b">b</button>'
    );
    document.querySelector<HTMLElement>('#a')!.focus();

    const event = tab(true);
    trapTabFocus(event, layer);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement?.id).toBe('b');
  });

  it('pulls a shift press back in from outside the layer', () => {
    // Focus can be outside without the user having tabbed there - a layer
    // that opened without moving focus, a click on the backdrop. Shift+Tab
    // from there belongs to the layer, or there is no way in.
    const layer = layerWith(
      '<button id="a">a</button><button id="b">b</button>'
    );
    document.querySelector<HTMLElement>('#outside')!.focus();

    const event = tab(true);
    trapTabFocus(event, layer);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement?.id).toBe('b');
  });

  it('holds the ring for a layer with nothing to offer', () => {
    // An empty modal that lets Tab out has no way back in, so the press is
    // swallowed rather than followed.
    const layer = layerWith('<p>nothing focusable</p>');
    document.querySelector<HTMLElement>('#outside')!.focus();

    const event = tab();
    trapTabFocus(event, layer);

    expect(event.defaultPrevented).toBe(true);
  });
});
