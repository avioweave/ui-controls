import { afterEach, describe, expect, it, vi } from 'vitest';

import { ensureStyles } from './ensure-styles.ts';

function injectedStyles() {
  return [...document.head.querySelectorAll('style[data-kglab-styles]')];
}

afterEach(() => {
  vi.unstubAllGlobals();

  for (const element of injectedStyles()) {
    element.remove();
  }
});

describe('ensureStyles', () => {
  it('appends a keyed style element carrying the stylesheet text', () => {
    ensureStyles('layout/chip.css', '.kglab-chip { color: red; }');

    const [element] = injectedStyles();

    expect(element?.getAttribute('data-kglab-styles')).toBe('layout/chip.css');
    expect(element?.textContent).toBe('.kglab-chip { color: red; }');
  });

  it('injects a given key only once', () => {
    ensureStyles('layout/panel.css', '.kglab-panel { color: red; }');
    ensureStyles('layout/panel.css', '.kglab-panel { color: blue; }');

    expect(injectedStyles()).toHaveLength(1);
  });

  it('keeps separate elements for distinct keys in injection order', () => {
    ensureStyles('layout/theme.css', ':root { --kglab-a: 1; }');
    ensureStyles('layout/avatar.css', '.kglab-avatar { color: red; }');

    expect(
      injectedStyles().map((element) =>
        element.getAttribute('data-kglab-styles')
      )
    ).toEqual(['layout/theme.css', 'layout/avatar.css']);
  });

  it('does nothing without a document, so server rendering stays safe', () => {
    vi.stubGlobal('document', undefined);

    expect(() =>
      ensureStyles('layout/tooltip.css', '.kglab-tooltip { color: red; }')
    ).not.toThrow();
  });
});
