import { type ReactNode, useId } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { keepNumberDraft, useOwnedDraft } from '../internal/use-owned-draft.ts';
import './form.css';

type AxisConfig = {
  min?: number;
  max?: number;
  step?: number | 'any';
  disabled?: boolean;
};

export type CoordinateFieldProps = {
  label: ReactNode;
  value: CoordinateValue;
  setValue: (value: CoordinateValue) => void;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  axes?: AxisConfig;
  xAxis?: AxisConfig;
  yAxis?: AxisConfig;
  zAxis?: AxisConfig;
  wAxis?: AxisConfig;
};

export type CoordinateValue =
  | { x: number; y: number }
  | { x: number; y: number; z: number }
  | { x: number; y: number; z: number; w: number };

const AXIS_KEYS = ['x', 'y', 'z', 'w'] as const;
type AxisKey = (typeof AXIS_KEYS)[number];

function hasAxis(value: CoordinateValue, key: AxisKey): boolean {
  return key in value;
}

function getAxis(value: CoordinateValue, key: AxisKey): number {
  return (value as Record<string, number>)[key] ?? 0;
}

function setAxis(
  value: CoordinateValue,
  key: AxisKey,
  n: number
): CoordinateValue {
  return { ...value, [key]: n };
}

function resolveAxisConfig(
  props: CoordinateFieldProps,
  key: AxisKey
): AxisConfig | undefined {
  const specific = props[`${key}Axis` as keyof CoordinateFieldProps] as
    AxisConfig | undefined;
  if (specific) return { ...props.axes, ...specific };
  return props.axes;
}

function AxisInput(props: {
  axis: AxisKey;
  value: number;
  onChange: (n: number) => void;
  config: AxisConfig | undefined;
  disabled: boolean | undefined;
  hasError: boolean;
  required: boolean | undefined;
}) {
  const [raw, setRaw] = useOwnedDraft(props.value, String, keepNumberDraft);
  const label = props.axis.toUpperCase();
  const cfg = props.config;
  const isDisabled = props.disabled ?? cfg?.disabled;

  return (
    <label className="kglab-coordinate-axis">
      <span className="kglab-coordinate-axis-label">{label}</span>
      <input
        className="kglab-field-input kglab-coordinate-axis-input"
        type="number"
        value={raw}
        onChange={(event) => {
          const text = event.target.value;
          setRaw(text);
          if (text !== '') {
            props.onChange(Number(text));
          }
        }}
        disabled={isDisabled}
        aria-label={label}
        aria-invalid={props.hasError ? true : undefined}
        aria-required={props.required ? true : undefined}
        {...(cfg?.min !== undefined ? { min: cfg.min } : {})}
        {...(cfg?.max !== undefined ? { max: cfg.max } : {})}
        {...(cfg?.step !== undefined ? { step: cfg.step } : {})}
      />
    </label>
  );
}

export function CoordinateField(props: CoordinateFieldProps) {
  const descriptionId = useId();
  const describedBy = props.error || props.hint ? descriptionId : undefined;
  const activeAxes = AXIS_KEYS.filter((key) => hasAxis(props.value, key));

  return (
    <div
      className={joinClassNames(
        'kglab-field',
        props.error ? 'kglab-field-invalid' : undefined
      )}
    >
      <span className="kglab-field-label">
        {props.label}
        {props.required ? (
          <span className="kglab-field-required" aria-hidden="true">
            *
          </span>
        ) : null}
      </span>
      <div
        className="kglab-coordinate-row"
        role="group"
        aria-label={typeof props.label === 'string' ? props.label : undefined}
        aria-describedby={describedBy}
      >
        {activeAxes.map((key) => (
          <AxisInput
            key={key}
            axis={key}
            value={getAxis(props.value, key)}
            onChange={(n) => props.setValue(setAxis(props.value, key, n))}
            config={resolveAxisConfig(props, key)}
            disabled={props.disabled}
            hasError={!!props.error}
            required={props.required}
          />
        ))}
      </div>
      {props.error ? (
        <small className="kglab-field-error" role="alert" id={descriptionId}>
          {props.error}
        </small>
      ) : props.hint ? (
        <small className="kglab-field-hint" id={descriptionId}>
          {props.hint}
        </small>
      ) : null}
    </div>
  );
}
