import type { CSSProperties, ReactNode } from 'react';
import './help.css';
import { joinClassNames } from '../internal/join-class-names.ts';
import { HelpButton } from '../internal/help-button.tsx';
import type { MetricSurfaceItem } from './metric-surface-item.tsx';

export function MetricSurfaceList(props: {
  items: readonly MetricSurfaceItem[];
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <MetricGrid
      items={props.items.map((item, index) =>
        item.kind === 'help' ? (
          <HelpMetric
            key={`help-${index}`}
            label={item.label}
            value={item.value}
            {...(item.detail === undefined ? {} : { detail: item.detail })}
            helpAriaLabel={item.helpAriaLabel}
            onHelp={item.onHelp}
            {...(item.helpTitle ? { helpTitle: item.helpTitle } : {})}
            {...(item.disabled === undefined
              ? {}
              : { disabled: item.disabled })}
            {...(item.valueClassName
              ? { valueClassName: item.valueClassName }
              : {})}
          />
        ) : (
          <Metric
            key={`metric-${index}`}
            label={item.label}
            value={item.value}
          />
        )
      )}
      {...(props.className ? { className: props.className } : {})}
      {...(props.style ? { style: props.style } : {})}
    />
  );
}

function Metric(props: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="kglab-metric">
      <span>{props.label}</span>
      <strong>{props.value}</strong>
    </div>
  );
}

function MetricGrid(props: {
  items: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={joinClassNames('kglab-metric-grid', props.className)}
      style={props.style}
    >
      {props.items}
    </div>
  );
}

function HelpMetric(props: {
  label: ReactNode;
  value: ReactNode;
  detail?: ReactNode;
  helpAriaLabel: string;
  onHelp: () => void;
  helpTitle?: string;
  disabled?: boolean;
  valueClassName?: string;
}) {
  return (
    <div className="kglab-metric">
      <span className="kglab-metric-head">
        <span>{props.label}</span>
        <HelpButton
          ariaLabel={props.helpAriaLabel}
          onClick={props.onHelp}
          title={props.helpTitle ?? props.helpAriaLabel}
          {...(props.disabled === undefined
            ? {}
            : { disabled: props.disabled })}
        />
      </span>
      <strong className={props.valueClassName}>{props.value}</strong>
      {props.detail ? <span>{props.detail}</span> : null}
    </div>
  );
}
