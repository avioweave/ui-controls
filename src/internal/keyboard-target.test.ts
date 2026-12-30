import { describe, expect, it } from 'vitest';

import { isComposingKeyEvent, isTextEntryTarget } from './keyboard-target.ts';

function target(node: unknown) {
  return { target: node as EventTarget | null };
}

describe('isTextEntryTarget', () => {
  it.each([
    ['INPUT', undefined, true],
    ['INPUT', 'text', true],
    ['INPUT', 'search', true],
    ['INPUT', 'number', true],
    ['INPUT', 'password', true],
    ['INPUT', 'email', true],
    ['INPUT', 'url', true],
    ['INPUT', 'tel', true],
    ['INPUT', 'date', true],
    ['TEXTAREA', undefined, true],
  ])('treats <%s type=%s> as text entry', (tagName, type, expected) => {
    expect(isTextEntryTarget(target({ tagName, type }))).toBe(expected);
  });

  it.each(['checkbox', 'radio', 'range', 'color', 'file', 'button', 'submit'])(
    'leaves <input type=%s> alone so a keybind still works there',
    (type) => {
      expect(isTextEntryTarget(target({ tagName: 'INPUT', type }))).toBe(false);
    }
  );

  it.each(['DIV', 'BUTTON', 'SELECT', 'CANVAS'])(
    'treats a plain <%s> as not text entry',
    (tagName) => {
      expect(isTextEntryTarget(target({ tagName }))).toBe(false);
    }
  );

  it('treats a contenteditable host as text entry whatever it is', () => {
    expect(
      isTextEntryTarget(target({ tagName: 'DIV', isContentEditable: true }))
    ).toBe(true);
  });

  it('matches the input type case-insensitively', () => {
    expect(
      isTextEntryTarget(target({ tagName: 'INPUT', type: 'Search' }))
    ).toBe(true);
  });

  it('says no rather than throwing when there is no target', () => {
    expect(isTextEntryTarget(target(null))).toBe(false);
    expect(isTextEntryTarget(target(window))).toBe(false);
  });

  it('reads a real focused input, not just a plain object', () => {
    const input = document.createElement('input');

    document.body.append(input);
    try {
      expect(isTextEntryTarget({ target: input })).toBe(true);
    } finally {
      input.remove();
    }
  });
});

describe('isComposingKeyEvent', () => {
  it.each([
    [{ isComposing: true }, true],
    [{ keyCode: 229 }, true],
    [{ isComposing: false, keyCode: 13 }, false],
    [{}, false],
  ])('%o -> %s', (event, expected) => {
    expect(isComposingKeyEvent(event)).toBe(expected);
  });

  it('reads a real KeyboardEvent, whose isComposing defaults to false', () => {
    expect(
      isComposingKeyEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    ).toBe(false);
    expect(
      isComposingKeyEvent(
        new KeyboardEvent('keydown', { key: 'Enter', isComposing: true })
      )
    ).toBe(true);
  });
});
