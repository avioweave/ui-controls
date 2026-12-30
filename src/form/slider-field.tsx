import {
  type CSSProperties,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import { CUE_SLIDE } from '../audio/audio-cue-names.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import { clampToRange } from '../internal/gauge-math.ts';
import { type FormatLocale, numberFormat } from '../internal/format-locale.ts';
import { useGestureAbort } from '../internal/use-gesture-abort.ts';
import { Field } from './field.tsx';
import './form.css';
import type { ControlVariantSubset } from '../layout/control-variant.ts';

export type SliderVariant = ControlVariantSubset<
  | 'accent'
  | 'primary'
  | 'secondary'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
>;

export type SliderValueFormatter = (value: number) => string;

const defaultFormatterFor =
  (locale: FormatLocale): SliderValueFormatter =>
  (value) =>
    numberFormat(locale, { maximumFractionDigits: 2 }).format(value);

export function SliderField(props: {
  label: ReactNode;
  value: number;
  setValue: (value: number) => void;
  hint?: ReactNode;
  error?: ReactNode;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
  showValue?: boolean;
  formatter?: SliderValueFormatter;
  /** Locale for the default value readout. Omit to follow the browser. */
  locale?: FormatLocale;
  variant?: SliderVariant;
}) {
  const descriptionId = useId();
  const describedBy = props.error || props.hint ? descriptionId : undefined;
  const publish = useAudioCue();
  const slidingRef = useRef(false);
  const lastValueRef = useRef(props.value);
  // Where the thumb was when the press landed. The native input keeps no such
  // record - by the time the button comes up the old value is gone - so the
  // one Escape restores has to be written down here.
  const startValueRef = useRef(props.value);
  const [sliding, setSliding] = useState(false);
  // The native range input goes on tracking the pointer after an abort, and
  // every pixel of that is a `change` event carrying a value the user has
  // already said no to. They are dropped until the button comes up.
  const abandonedRef = useRef(false);

  const min = props.min ?? 0;
  const max = props.max ?? 100;
  const range = max - min;
  const percent =
    range > 0 ? clampToRange(((props.value - min) / range) * 100, 0, 100) : 0;
  const variant = props.variant ?? 'accent';

  useGestureAbort(sliding, () => {
    abandonedRef.current = true;
    slidingRef.current = false;
    setSliding(false);
    props.setValue(startValueRef.current);
  });

  const valueText = props.showValue
    ? (props.formatter ?? defaultFormatterFor(props.locale))(props.value)
    : undefined;

  return (
    <Field
      label={props.label}
      descriptionId={descriptionId}
      {...(props.hint ? { hint: props.hint } : {})}
      {...(props.error ? { error: props.error } : {})}
    >
      <div className="kglab-slider-track">
        <input
          className={joinClassNames(
            'kglab-slider',
            variant !== 'accent' ? `kglab-slider--${variant}` : undefined,
            props.className
          )}
          type="range"
          min={min}
          max={max}
          value={props.value}
          disabled={props.disabled}
          onPointerDown={() => {
            if (!props.disabled && !slidingRef.current) {
              slidingRef.current = true;
              abandonedRef.current = false;
              startValueRef.current = props.value;
              setSliding(true);
              publish({ name: CUE_SLIDE });
            }
          }}
          onPointerUp={() => {
            slidingRef.current = false;
            abandonedRef.current = false;
            setSliding(false);
          }}
          onPointerCancel={() => {
            slidingRef.current = false;
            abandonedRef.current = false;
            setSliding(false);
          }}
          onLostPointerCapture={() => {
            slidingRef.current = false;
            abandonedRef.current = false;
            setSliding(false);
          }}
          onChange={(event) => {
            if (abandonedRef.current) return;
            const next = Number(event.target.value);
            if (next !== lastValueRef.current) {
              lastValueRef.current = next;
              if (!slidingRef.current) publish({ name: CUE_SLIDE });
            }
            props.setValue(next);
          }}
          style={{ '--kglab-slider-fill': `${percent}%` } as CSSProperties}
          aria-describedby={describedBy}
          aria-invalid={props.error ? true : undefined}
          aria-valuetext={valueText}
          {...(props.step !== undefined ? { step: props.step } : {})}
        />
        {valueText !== undefined ? (
          <output className="kglab-slider-value">{valueText}</output>
        ) : null}
      </div>
    </Field>
  );
}
