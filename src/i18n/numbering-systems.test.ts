import { describe, expect, it } from 'vitest';
import {
  NUMBERING_SYSTEMS,
  getDefaultNumberingSystem,
  getNumberingSystem,
  getNumberingSystemsForLocale,
  isNumberingSystemSupported,
  listSupportedNumberingSystems,
  withNumberingSystem,
} from './numbering-systems.ts';

describe('NUMBERING_SYSTEMS', () => {
  it('lists ten digits for every entry', () => {
    for (const entry of NUMBERING_SYSTEMS) {
      expect(Array.from(entry.digits)).toHaveLength(10);
    }
  });

  it('has no duplicate ids', () => {
    const ids = NUMBERING_SYSTEMS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('lists digits that match what Intl renders', () => {
    for (const entry of NUMBERING_SYSTEMS) {
      if (!isNumberingSystemSupported(entry.id)) continue;
      const formatter = new Intl.NumberFormat(`en-u-nu-${entry.id}`, {
        useGrouping: false,
      });
      const rendered = Array.from({ length: 10 }, (_, i) =>
        formatter.format(i)
      ).join('');
      expect(rendered).toBe(entry.digits);
    }
  });
});

describe('getNumberingSystem', () => {
  it('returns the catalog entry for a known id', () => {
    expect(getNumberingSystem('arab').digits).toBe('٠١٢٣٤٥٦٧٨٩');
  });

  it('falls back to a placeholder entry for an unknown id', () => {
    const entry = getNumberingSystem('nonesuch');
    expect(entry).toEqual({
      id: 'nonesuch',
      nativeName: 'nonesuch',
      englishName: 'nonesuch',
      digits: '',
    });
  });
});

describe('isNumberingSystemSupported', () => {
  it('accepts decimal systems', () => {
    expect(isNumberingSystemSupported('latn')).toBe(true);
    expect(isNumberingSystemSupported('arab')).toBe(true);
  });

  it('rejects algorithmic systems Intl silently drops', () => {
    // `hansfin` resolves without throwing but renders Western digits, which is
    // exactly the trap this guard exists for.
    expect(isNumberingSystemSupported('hansfin')).toBe(false);
    expect(isNumberingSystemSupported('hant')).toBe(false);
  });

  it('rejects an unknown key', () => {
    expect(isNumberingSystemSupported('nonesuch')).toBe(false);
  });

  it('returns the same answer when asked twice', () => {
    expect(isNumberingSystemSupported('deva')).toBe(
      isNumberingSystemSupported('deva')
    );
  });
});

describe('listSupportedNumberingSystems', () => {
  it('includes latn and only supported entries', () => {
    const ids = listSupportedNumberingSystems().map((e) => e.id);
    expect(ids).toContain('latn');
    for (const id of ids) expect(isNumberingSystemSupported(id)).toBe(true);
  });
});

describe('getDefaultNumberingSystem', () => {
  it('reports the locale default', () => {
    expect(getDefaultNumberingSystem('en-US')).toBe('latn');
  });

  it('reports arab for locales that default to it', () => {
    expect(getDefaultNumberingSystem('ar-EG')).toBe('arab');
  });

  it('falls back to latn for an unusable tag', () => {
    expect(getDefaultNumberingSystem('not a tag')).toBe('latn');
  });
});

describe('getNumberingSystemsForLocale', () => {
  it('offers both Arabic digit sets, locale default first', () => {
    const ids = getNumberingSystemsForLocale('ar-EG').map((e) => e.id);
    expect(ids[0]).toBe('arab');
    expect(ids).toContain('latn');
  });

  it('offers the same pair for ar, which defaults to latn', () => {
    const ids = getNumberingSystemsForLocale('ar').map((e) => e.id);
    expect(ids[0]).toBe('latn');
    expect(ids).toContain('arab');
  });

  it('offers han decimal digits for Chinese', () => {
    expect(getNumberingSystemsForLocale('zh-CN').map((e) => e.id)).toContain(
      'hanidec'
    );
  });

  it('returns only latn for a locale with no alternates', () => {
    expect(getNumberingSystemsForLocale('en-US').map((e) => e.id)).toEqual([
      'latn',
    ]);
  });

  it('does not repeat a system listed as both default and alternate', () => {
    const ids = getNumberingSystemsForLocale('bn').map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('matches the language when the tag carries a region', () => {
    expect(getNumberingSystemsForLocale('hi_IN').map((e) => e.id)).toContain(
      'deva'
    );
  });
});

describe('withNumberingSystem', () => {
  it('appends the unicode extension', () => {
    expect(withNumberingSystem('ar-EG', 'latn')).toBe('ar-EG-u-nu-latn');
  });

  it('returns the locale unchanged with no system', () => {
    expect(withNumberingSystem('ar-EG')).toBe('ar-EG');
  });

  it('normalizes underscores', () => {
    expect(withNumberingSystem('ar_EG', 'arab')).toBe('ar-EG-u-nu-arab');
  });

  it('leaves a tag that already carries an extension alone', () => {
    expect(withNumberingSystem('ar-EG-u-nu-latn', 'arab')).toBe(
      'ar-EG-u-nu-latn'
    );
  });
});
