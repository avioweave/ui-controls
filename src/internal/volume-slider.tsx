import type { CSSProperties } from 'react';
import { joinClassNames } from './join-class-names.ts';
import { clampToRange } from './gauge-math.ts';
import { type FormatLocale, numberFormat } from './format-locale.ts';

export function formatVolumePercent(volume: number, locale?: FormatLocale) {
  return numberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 0,
  }).format(volume / 100);
}

/** Shared 0-100 volume range input. Callers own the label markup. */
export function VolumeSlider(props: {
  volume: number;
  onVolumeChange: (value: number) => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const volume = clampToRange(props.volume, 0, 100);

  return (
    <input
      className={joinClassNames('kglab-slider', props.className)}
      type="range"
      min={0}
      max={100}
      step={1}
      value={volume}
      onChange={(event) => props.onVolumeChange(Number(event.target.value))}
      disabled={props.disabled}
      style={{ '--kglab-slider-fill': `${volume}%` } as CSSProperties}
      {...(props.ariaLabel === undefined
        ? {}
        : { 'aria-label': props.ariaLabel })}
    />
  );
}
