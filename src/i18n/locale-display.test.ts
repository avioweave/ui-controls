// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getLocaleDisplay, KNOWN_LOCALES } from './locale-display.ts';

describe('getLocaleDisplay', () => {
  it('returns known locale entry', () => {
    const entry = getLocaleDisplay('es');
    expect(entry.nativeName).toBe('Español');
    expect(entry.englishName).toBe('Spanish');
    expect(entry.emoji).toBe('🇪🇸');
  });

  it('returns fallback for unknown tag', () => {
    const entry = getLocaleDisplay('xx-YY');
    expect(entry.tag).toBe('xx-YY');
    expect(entry.nativeName).toBe('xx-YY');
    expect(entry.svg).toBeUndefined();
  });

  it('includes the pirate private use tag', () => {
    expect(KNOWN_LOCALES['x-pirate']).toBeDefined();
    expect(KNOWN_LOCALES['x-pirate']!.emoji).toBe('🏴‍☠️');
  });

  it('provides svg glyph icons for all known locales', () => {
    for (const [tag, entry] of Object.entries(KNOWN_LOCALES)) {
      expect(entry.svg, `${tag} should have an svg`).toBeDefined();
      expect(entry.svg).toContain('<svg');
      expect(entry.svg).toContain('</svg>');
    }
  });

  it('generates unique svg icons per locale', () => {
    const svgs = Object.values(KNOWN_LOCALES).map((e) => e.svg);
    expect(new Set(svgs).size).toBe(svgs.length);
  });
});
