/** Color math for pickers and palettes: hex/RGB/HSL conversion, harmonies, contrast. */

export type Rgb = { r: number; g: number; b: number };
export type Hsl = { h: number; s: number; l: number };

/** Color-theory relationships offered by pickers. */
export type ColorHarmony =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'split-complementary'
  | 'tetradic'
  | 'monochromatic';

export const COLOR_HARMONIES: readonly ColorHarmony[] = [
  'complementary',
  'analogous',
  'triadic',
  'split-complementary',
  'tetradic',
  'monochromatic',
];

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** Wraps a hue into [0, 360). */
export function normalizeHue(hue: number): number {
  if (!Number.isFinite(hue)) return 0;
  return ((hue % 360) + 360) % 360;
}

/** Parses `#abc`, `#aabbcc`, or the same without `#`. Returns null when unparseable. */
export function parseHex(hex: string): Rgb | null {
  const match = HEX_PATTERN.exec(hex.trim());
  if (match === null) return null;

  const digits = match[1] ?? '';
  const full =
    digits.length === 3 ? digits.replace(/./g, (char) => char + char) : digits;

  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

/** True when `hex` is a shorthand or full hex color, with or without `#`. */
export function isHexColor(hex: string): boolean {
  return HEX_PATTERN.test(hex.trim());
}

export function rgbToHex(rgb: Rgb): string {
  const channel = (value: number) =>
    Math.round(clamp(value, 0, 255))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(rgb.r)}${channel(rgb.g)}${channel(rgb.b)}`;
}

export function rgbToHsl(rgb: Rgb): Hsl {
  const r = clamp(rgb.r, 0, 255) / 255;
  const g = clamp(rgb.g, 0, 255) / 255;
  const b = clamp(rgb.b, 0, 255) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) return { h: 0, s: 0, l: l * 100 };

  const s = delta / (1 - Math.abs(2 * l - 1));

  let h: number;
  if (max === r) h = ((g - b) / delta) % 6;
  else if (max === g) h = (b - r) / delta + 2;
  else h = (r - g) / delta + 4;

  return { h: normalizeHue(h * 60), s: s * 100, l: l * 100 };
}

export function hslToRgb(hsl: Hsl): Rgb {
  const h = normalizeHue(hsl.h);
  const s = clamp(hsl.s, 0, 100) / 100;
  const l = clamp(hsl.l, 0, 100) / 100;

  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };

  return {
    r: Math.round(channel(0) * 255),
    g: Math.round(channel(8) * 255),
    b: Math.round(channel(4) * 255),
  };
}

export function hslToHex(hsl: Hsl): string {
  return rgbToHex(hslToRgb(hsl));
}

/** Returns null when `hex` is unparseable, so callers can keep the user's draft text. */
export function hexToHsl(hex: string): Hsl | null {
  const rgb = parseHex(hex);
  return rgb === null ? null : rgbToHsl(rgb);
}

/** Hue offsets each harmony applies to the base hue, base hue first. */
const HARMONY_OFFSETS: Record<ColorHarmony, readonly number[]> = {
  complementary: [0, 180],
  analogous: [0, -30, 30],
  triadic: [0, 120, 240],
  'split-complementary': [0, 150, 210],
  tetradic: [0, 90, 180, 270],
  monochromatic: [0, 0, 0, 0],
};

/** Lightness steps used by `monochromatic`, which varies lightness rather than hue. */
const MONOCHROMATIC_LIGHTNESS_STEPS: readonly number[] = [0, -20, 20, -35];

/**
 * Colors related to `base` by `harmony`, always starting with `base` itself.
 * Monochromatic shifts lightness instead of hue and clamps to a visible range,
 * so a near-black or near-white base still yields distinguishable swatches.
 */
export function harmonyColors(base: Hsl, harmony: ColorHarmony): Hsl[] {
  if (harmony === 'monochromatic') {
    return MONOCHROMATIC_LIGHTNESS_STEPS.map((step) => ({
      h: normalizeHue(base.h),
      s: clamp(base.s, 0, 100),
      l: clamp(clamp(base.l, 0, 100) + step, 8, 92),
    }));
  }

  return HARMONY_OFFSETS[harmony].map((offset) => ({
    h: normalizeHue(base.h + offset),
    s: clamp(base.s, 0, 100),
    l: clamp(base.l, 0, 100),
  }));
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance(rgb: Rgb): number {
  const channel = (value: number) => {
    const v = clamp(value, 0, 255) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b)
  );
}

/** WCAG contrast ratio between two colors, 1 to 21. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

/** `'#000000'` or `'#ffffff'`, whichever contrasts more with `rgb`. */
export function readableTextColor(rgb: Rgb): string {
  const black = { r: 0, g: 0, b: 0 };
  const white = { r: 255, g: 255, b: 255 };
  return contrastRatio(rgb, black) >= contrastRatio(rgb, white)
    ? '#000000'
    : '#ffffff';
}
