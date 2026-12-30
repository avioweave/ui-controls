import type { ReactNode } from 'react';
import { useId, useState } from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import {
  CUE_NAVIGATE,
  CUE_PRESS,
  CUE_SLIDE,
} from '../audio/audio-cue-names.ts';
import { useCommittedCue } from '../internal/use-committed-cue.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import type { ColorHarmony, Hsl, Rgb } from '../utils/color.ts';
import {
  COLOR_HARMONIES,
  contrastRatio,
  harmonyColors,
  hslToHex,
  isHexColor,
  parseHex,
  readableTextColor,
  rgbToHsl,
} from '../utils/color.ts';
import { Field } from './field.tsx';
import './form.css';

const BLACK = { r: 0, g: 0, b: 0 };
const WHITE = { r: 255, g: 255, b: 255 };

const HARMONY_LABELS: Record<ColorHarmony, string> = {
  complementary: 'Complementary',
  analogous: 'Analogous',
  triadic: 'Triadic',
  'split-complementary': 'Split complementary',
  tetradic: 'Tetradic',
  monochromatic: 'Monochromatic',
};

export type ColorPickerFieldProps = {
  label: ReactNode;
  /** Current color as a hex string. Unparseable values fall back to black. */
  value: string;
  /** Receives a full lowercase `#rrggbb` hex on every change. */
  setValue: (hex: string) => void;
  hint?: ReactNode;
  error?: ReactNode;
  /** Harmony shown on first render. Default `complementary`. */
  defaultHarmony?: ColorHarmony;
  /** Hides the harmony picker and its swatches. Default false. */
  hideHarmony?: boolean;
  /** Hides the WCAG contrast readout against black and white. Default false. */
  hideContrast?: boolean;
  disabled?: boolean;
  className?: string;
};

/** Two decimals is what WCAG thresholds are quoted to. */
function formatRatio(ratio: number): string {
  return `${ratio.toFixed(2)}:1`;
}

/*
 * Hue and saturation are ambiguous at the edges of the color space: every fully
 * desaturated color reports hue 0, and black reports both hue and saturation 0.
 * Deriving the sliders from `value` alone would therefore snap the hue slider
 * home the moment lightness reaches 0, losing the user's place. We keep the
 * last unambiguous hue and saturation in state and only re-read them from
 * `value` when the caller changes it to a color we did not emit.
 */
export function ColorPickerField(props: ColorPickerFieldProps) {
  const descriptionId = useId();
  const describedBy = props.error || props.hint ? descriptionId : undefined;
  const publish = useAudioCue();
  const propose = useCommittedCue(props.value, publish);
  const rgb = parseHex(props.value) ?? BLACK;
  const derived = rgbToHsl(rgb);

  const [memory, setMemory] = useState({
    hex: props.value,
    h: derived.h,
    s: derived.s,
  });
  const [draft, setDraft] = useState<string | null>(null);
  const [harmony, setHarmony] = useState<ColorHarmony>(
    props.defaultHarmony ?? 'complementary'
  );

  if (memory.hex !== props.value) {
    setMemory({
      hex: props.value,
      h: derived.s > 0 ? derived.h : memory.h,
      s: derived.l > 0 && derived.l < 100 ? derived.s : memory.s,
    });
  }

  const hsl: Hsl = {
    h: derived.s > 0 ? derived.h : memory.h,
    s: derived.l > 0 && derived.l < 100 ? derived.s : memory.s,
    l: derived.l,
  };

  const hex = hslToHex(hsl);
  const disabled = props.disabled === true;
  const harmonyId = useId();

  const commit = (next: Hsl, cue: string) => {
    if (disabled) return;
    setDraft(null);
    propose({ name: cue });
    props.setValue(hslToHex(next));
  };

  const swatches = harmonyColors(hsl, harmony).map((color) => ({
    hsl: color,
    hex: hslToHex(color),
  }));

  const onBlack = contrastRatio(rgb, BLACK);
  const onWhite = contrastRatio(rgb, WHITE);

  const sliders: {
    key: 'h' | 's' | 'l';
    label: string;
    max: number;
    suffix: string;
  }[] = [
    { key: 'h', label: 'Hue', max: 360, suffix: '°' },
    { key: 's', label: 'Saturation', max: 100, suffix: '%' },
    { key: 'l', label: 'Lightness', max: 100, suffix: '%' },
  ];

  return (
    <Field
      label={props.label}
      descriptionId={descriptionId}
      {...(props.hint ? { hint: props.hint } : {})}
      {...(props.error ? { error: props.error } : {})}
    >
      <div
        className={joinClassNames(
          'kglab-color-picker',
          disabled ? 'kglab-color-picker--disabled' : undefined,
          props.className
        )}
        data-testid="kglab-color-picker"
      >
        <div className="kglab-color-picker-head">
          <span
            className="kglab-color-picker-preview"
            data-testid="kglab-color-picker-preview"
            style={{ background: hex, color: readableTextColor(rgb) }}
            aria-hidden="true"
          >
            {hex}
          </span>
          <input
            className="kglab-color-picker-hex"
            type="text"
            inputMode="text"
            spellCheck={false}
            aria-label="Hex color"
            aria-describedby={describedBy}
            aria-invalid={
              draft !== null && !isHexColor(draft) ? true : undefined
            }
            value={draft ?? hex}
            disabled={disabled}
            onChange={(event) => {
              const next = event.target.value;
              setDraft(next);
              if (isHexColor(next)) {
                const parsed = parseHex(next);
                if (parsed !== null) props.setValue(canonicalHex(parsed));
              }
            }}
            onBlur={() => setDraft(null)}
          />
        </div>

        <div className="kglab-color-picker-sliders">
          {sliders.map((slider) => (
            <div className="kglab-color-picker-slider-row" key={slider.key}>
              <span className="kglab-color-picker-slider-label">
                {slider.label}
              </span>
              <input
                className="kglab-color-picker-slider"
                type="range"
                min={0}
                max={slider.max}
                step={1}
                value={Math.round(hsl[slider.key])}
                disabled={disabled}
                aria-label={slider.label}
                aria-valuetext={`${Math.round(hsl[slider.key])}${slider.suffix}`}
                onChange={(event) =>
                  commit(
                    { ...hsl, [slider.key]: Number(event.target.value) },
                    CUE_SLIDE
                  )
                }
              />
              <output className="kglab-color-picker-slider-value">
                {Math.round(hsl[slider.key])}
                {slider.suffix}
              </output>
            </div>
          ))}
        </div>

        {props.hideHarmony === true ? null : (
          <div className="kglab-color-picker-harmony">
            <label
              className="kglab-color-picker-harmony-label"
              htmlFor={harmonyId}
            >
              Harmony
            </label>
            <select
              id={harmonyId}
              className="kglab-color-picker-harmony-select"
              value={harmony}
              disabled={disabled}
              onChange={(event) => {
                if (disabled) return;
                publish({ name: CUE_NAVIGATE });
                setHarmony(event.target.value as ColorHarmony);
              }}
            >
              {COLOR_HARMONIES.map((option) => (
                <option key={option} value={option}>
                  {HARMONY_LABELS[option]}
                </option>
              ))}
            </select>
            <div
              className="kglab-color-picker-swatches"
              data-testid="kglab-color-picker-swatches"
            >
              {swatches.map((swatch, index) => (
                <button
                  key={`${swatch.hex}-${index}`}
                  type="button"
                  className={joinClassNames(
                    'kglab-color-picker-swatch',
                    swatch.hex === hex
                      ? 'kglab-color-picker-swatch--current'
                      : undefined
                  )}
                  style={{ background: swatch.hex }}
                  disabled={disabled}
                  aria-label={`Use ${HARMONY_LABELS[harmony].toLowerCase()} color ${swatch.hex}`}
                  aria-pressed={swatch.hex === hex}
                  onClick={() => commit(swatch.hsl, CUE_PRESS)}
                />
              ))}
            </div>
          </div>
        )}

        {props.hideContrast === true ? null : (
          <p
            className="kglab-color-picker-contrast"
            data-testid="kglab-color-picker-contrast"
          >
            Contrast {formatRatio(onBlack)} on black, {formatRatio(onWhite)} on
            white
          </p>
        )}
      </div>
    </Field>
  );
}

/** Normalizes user-typed hex (shorthand, uppercase, no hash) to `#rrggbb`. */
function canonicalHex(rgb: Rgb): string {
  return hslToHex(rgbToHsl(rgb));
}
