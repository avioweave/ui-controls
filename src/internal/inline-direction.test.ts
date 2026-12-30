import { afterEach, describe, expect, it } from 'vitest';
import { inlineKeyStep, isInlineReversed } from './inline-direction.ts';

afterEach(() => {
  document.documentElement.dir = 'ltr';
  document.body.innerHTML = '';
});

const mount = (html: string) => {
  document.body.innerHTML = html;
  return document.getElementById('target')!;
};

describe('isInlineReversed', () => {
  it('follows the document direction', () => {
    const target = mount('<div id="target"></div>');
    expect(isInlineReversed(target)).toBe(false);

    document.documentElement.dir = 'rtl';
    expect(isInlineReversed(target)).toBe(true);
  });

  it('follows the nearest subtree that sets its own direction', () => {
    // The reason this is asked of the element rather than of
    // `documentElement`: an embedded control inside a `dir` island runs the
    // other way from the page around it, and the island is what the user sees.
    document.documentElement.dir = 'rtl';
    const target = mount('<div dir="ltr"><span id="target"></span></div>');

    expect(isInlineReversed(target)).toBe(false);
  });

  it('is false for nothing at all', () => {
    // Every caller reads it off a ref, and a ref is null before the first
    // commit and after unmount. LTR is the safe answer: it is what the
    // handlers did before this existed.
    expect(isInlineReversed(null)).toBe(false);
    expect(isInlineReversed(undefined)).toBe(false);
  });
});

describe('inlineKeyStep', () => {
  it('is zero for a key that is not on the inline axis', () => {
    const target = mount('<div id="target"></div>');

    for (const key of ['ArrowUp', 'ArrowDown', 'Home', 'End', 'a']) {
      expect(inlineKeyStep(key, target)).toBe(0);
    }
  });

  it('points towards the inline end in each direction', () => {
    const target = mount('<div id="target"></div>');
    expect(inlineKeyStep('ArrowRight', target)).toBe(1);
    expect(inlineKeyStep('ArrowLeft', target)).toBe(-1);

    document.documentElement.dir = 'rtl';
    expect(inlineKeyStep('ArrowRight', target)).toBe(-1);
    expect(inlineKeyStep('ArrowLeft', target)).toBe(1);
  });
});
