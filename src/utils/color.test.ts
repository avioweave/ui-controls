// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  COLOR_HARMONIES,
  contrastRatio,
  harmonyColors,
  hexToHsl,
  hslToHex,
  hslToRgb,
  isHexColor,
  normalizeHue,
  parseHex,
  readableTextColor,
  relativeLuminance,
  rgbToHex,
  rgbToHsl,
} from './color.ts';

describe('normalizeHue', () => {
  it('leaves an in-range hue alone', () => {
    expect(normalizeHue(200)).toBe(200);
  });

  it('wraps 360 to 0', () => {
    expect(normalizeHue(360)).toBe(0);
  });

  it('wraps negatives forward', () => {
    expect(normalizeHue(-30)).toBe(330);
  });

  it('wraps multiple turns', () => {
    expect(normalizeHue(760)).toBe(40);
  });

  it('falls back to 0 for non-finite input', () => {
    expect(normalizeHue(Number.NaN)).toBe(0);
  });
});

describe('parseHex', () => {
  it('parses a full hex', () => {
    expect(parseHex('#3366ff')).toEqual({ r: 0x33, g: 0x66, b: 0xff });
  });

  it('parses without the leading hash', () => {
    expect(parseHex('3366ff')).toEqual({ r: 0x33, g: 0x66, b: 0xff });
  });

  it('expands shorthand', () => {
    expect(parseHex('#36f')).toEqual({ r: 0x33, g: 0x66, b: 0xff });
  });

  it('ignores surrounding whitespace', () => {
    expect(parseHex('  #36f  ')).toEqual({ r: 0x33, g: 0x66, b: 0xff });
  });

  it('is case-insensitive', () => {
    expect(parseHex('#3366FF')).toEqual(parseHex('#3366ff'));
  });

  it('rejects a wrong-length string', () => {
    expect(parseHex('#12345')).toBeNull();
  });

  it('rejects non-hex characters', () => {
    expect(parseHex('#gggggg')).toBeNull();
  });

  it('rejects an empty string', () => {
    expect(parseHex('')).toBeNull();
  });
});

describe('isHexColor', () => {
  it('accepts shorthand and full forms', () => {
    expect(isHexColor('#abc')).toBe(true);
    expect(isHexColor('aabbcc')).toBe(true);
  });

  it('rejects anything else', () => {
    expect(isHexColor('rebeccapurple')).toBe(false);
  });
});

describe('rgbToHex', () => {
  it('pads single-digit channels', () => {
    expect(rgbToHex({ r: 1, g: 2, b: 3 })).toBe('#010203');
  });

  it('rounds fractional channels', () => {
    expect(rgbToHex({ r: 0.6, g: 0, b: 0 })).toBe('#010000');
  });

  it('clamps out-of-range channels', () => {
    expect(rgbToHex({ r: 300, g: -20, b: 128 })).toBe('#ff0080');
  });

  it('clamps non-finite channels to 0', () => {
    expect(rgbToHex({ r: Number.NaN, g: 0, b: 0 })).toBe('#000000');
  });
});

describe('rgbToHsl', () => {
  it('reports achromatic gray with zero saturation', () => {
    expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({
      h: 0,
      s: 0,
      l: (128 / 255) * 100,
    });
  });

  it('reads pure red', () => {
    const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
    expect(hsl.h).toBe(0);
    expect(hsl.s).toBeCloseTo(100);
    expect(hsl.l).toBeCloseTo(50);
  });

  it('reads pure green from the green-max branch', () => {
    expect(rgbToHsl({ r: 0, g: 255, b: 0 }).h).toBeCloseTo(120);
  });

  it('reads pure blue from the blue-max branch', () => {
    expect(rgbToHsl({ r: 0, g: 0, b: 255 }).h).toBeCloseTo(240);
  });

  it('wraps the red-max negative hue forward', () => {
    expect(rgbToHsl({ r: 255, g: 0, b: 128 }).h).toBeCloseTo(330, 0);
  });
});

describe('hslToRgb', () => {
  it.each([
    [0, { r: 255, g: 0, b: 0 }],
    [60, { r: 255, g: 255, b: 0 }],
    [120, { r: 0, g: 255, b: 0 }],
    [180, { r: 0, g: 255, b: 255 }],
    [240, { r: 0, g: 0, b: 255 }],
    [300, { r: 255, g: 0, b: 255 }],
  ])('covers every sector at hue %i', (h, expected) => {
    expect(hslToRgb({ h, s: 100, l: 50 })).toEqual(expected);
  });

  it('wraps a hue of 360 back to the first sector', () => {
    expect(hslToRgb({ h: 360, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('clamps saturation and lightness', () => {
    expect(hslToRgb({ h: 0, s: 500, l: 500 })).toEqual({
      r: 255,
      g: 255,
      b: 255,
    });
  });
});

describe('hex and hsl round trips', () => {
  it.each(['#3366ff', '#000000', '#ffffff', '#7f7f7f', '#12ab56'])(
    'round-trips %s',
    (hex) => {
      const hsl = hexToHsl(hex);
      expect(hsl).not.toBeNull();
      expect(hslToHex(hsl as never)).toBe(hex);
    }
  );

  it('returns null for an unparseable hex', () => {
    expect(hexToHsl('nope')).toBeNull();
  });
});

describe('harmonyColors', () => {
  it('always starts with the base color', () => {
    const base = { h: 210, s: 80, l: 50 };
    for (const harmony of COLOR_HARMONIES) {
      expect(harmonyColors(base, harmony)[0]?.h).toBe(210);
    }
  });

  it('puts the complement opposite the base', () => {
    const colors = harmonyColors({ h: 30, s: 50, l: 50 }, 'complementary');
    expect(colors[1]?.h).toBe(210);
  });

  it('wraps analogous hues below zero', () => {
    const colors = harmonyColors({ h: 10, s: 50, l: 50 }, 'analogous');
    expect(colors[1]?.h).toBe(340);
  });

  it('spaces triadic hues evenly', () => {
    expect(
      harmonyColors({ h: 0, s: 50, l: 50 }, 'triadic').map((c) => c.h)
    ).toEqual([0, 120, 240]);
  });

  it('flanks the complement for split-complementary', () => {
    expect(
      harmonyColors({ h: 0, s: 50, l: 50 }, 'split-complementary').map(
        (c) => c.h
      )
    ).toEqual([0, 150, 210]);
  });

  it('returns four tetradic hues', () => {
    expect(
      harmonyColors({ h: 0, s: 50, l: 50 }, 'tetradic').map((c) => c.h)
    ).toEqual([0, 90, 180, 270]);
  });

  it('varies lightness rather than hue for monochromatic', () => {
    const shades = harmonyColors({ h: 200, s: 60, l: 50 }, 'monochromatic');
    expect(shades.every((c) => c.h === 200)).toBe(true);
    expect(shades.map((c) => c.l)).toEqual([50, 30, 70, 15]);
  });

  it('keeps monochromatic shades visible for a near-black base', () => {
    const shades = harmonyColors({ h: 0, s: 0, l: 0 }, 'monochromatic');
    expect(shades.map((c) => c.l)).toEqual([8, 8, 20, 8]);
  });

  it('clamps an out-of-range base saturation', () => {
    expect(harmonyColors({ h: 0, s: 300, l: 50 }, 'triadic')[0]?.s).toBe(100);
  });
});

describe('relativeLuminance', () => {
  it('is 0 for black', () => {
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
  });

  it('is 1 for white', () => {
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1);
  });

  it('uses the linear branch for very dark channels', () => {
    expect(relativeLuminance({ r: 5, g: 0, b: 0 })).toBeCloseTo(
      0.2126 * (5 / 255 / 12.92)
    );
  });
});

describe('contrastRatio', () => {
  it('is 21 for black against white', () => {
    expect(
      contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })
    ).toBeCloseTo(21);
  });

  it('is 1 for a color against itself', () => {
    expect(
      contrastRatio({ r: 20, g: 60, b: 90 }, { r: 20, g: 60, b: 90 })
    ).toBe(1);
  });

  it('is order-independent', () => {
    const a = { r: 10, g: 20, b: 30 };
    const b = { r: 200, g: 180, b: 160 };
    expect(contrastRatio(a, b)).toBeCloseTo(contrastRatio(b, a));
  });
});

describe('readableTextColor', () => {
  it('picks black on a light background', () => {
    expect(readableTextColor({ r: 255, g: 255, b: 0 })).toBe('#000000');
  });

  it('picks white on a dark background', () => {
    expect(readableTextColor({ r: 20, g: 20, b: 40 })).toBe('#ffffff');
  });
});
