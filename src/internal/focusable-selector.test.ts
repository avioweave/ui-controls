import { afterEach, describe, expect, it } from 'vitest';
import { FOCUSABLE_SELECTOR } from './focusable-selector.ts';

afterEach(() => {
  document.body.innerHTML = '';
});

const matched = (html: string) => {
  document.body.innerHTML = html;
  return [
    ...document.body.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ].map((one) => one.id);
};

describe('FOCUSABLE_SELECTOR', () => {
  it('reaches the controls Tab reaches', () => {
    expect(
      matched(
        '<button id="button">b</button><a id="link" href="#x">a</a>' +
          '<input id="input" /><select id="select"></select>' +
          '<textarea id="textarea"></textarea><div id="stop" tabindex="0"></div>'
      )
    ).toEqual(['button', 'link', 'input', 'select', 'textarea', 'stop']);
  });

  it('skips a disabled control and a removed tab stop', () => {
    // A disabled control is not in the order at all, and `tabindex="-1"` is
    // "focusable by script, not by Tab" - the distinction the whole selector
    // exists to make.
    expect(
      matched(
        '<button id="off" disabled>b</button><input id="offtoo" disabled />' +
          '<div id="script" tabindex="-1"></div><button id="on">b</button>'
      )
    ).toEqual(['on']);
  });

  it('says nothing about whether a match is visible', () => {
    // The documented limit, pinned so it is a decision rather than an
    // oversight: an `inert` or `hidden` subtree still matches, and filtering
    // it is the caller's job - `trappableElements` does, `Popover` does not
    // need to, and neither can be written correctly against a selector that
    // quietly did half of it.
    expect(
      matched(
        '<div inert><button id="inert">b</button></div>' +
          '<button id="hidden" hidden>b</button>' +
          '<button id="ariahidden" aria-hidden="true">b</button>'
      )
    ).toEqual(['inert', 'hidden', 'ariahidden']);
  });
});
