import type { ReactNode } from 'react';
import './help.css';

export type MetricSurfaceItem =
  | {
      kind?: 'metric';
      label: ReactNode;
      value: ReactNode;
    }
  | {
      kind: 'help';
      label: ReactNode;
      value: ReactNode;
      detail?: ReactNode;
      helpAriaLabel: string;
      onHelp: () => void;
      helpTitle?: string;
      disabled?: boolean;
      valueClassName?: string;
    };

export function createMetricSurfaceItem(
  label: ReactNode,
  value: ReactNode
): MetricSurfaceItem {
  return { label, value };
}

export function createHelpMetricSurfaceItem(input: {
  label: ReactNode;
  value: ReactNode;
  detail?: ReactNode;
  helpAriaLabel: string;
  onHelp: () => void;
  helpTitle?: string;
  disabled?: boolean;
  valueClassName?: string;
}): MetricSurfaceItem {
  return {
    kind: 'help',
    label: input.label,
    value: input.value,
    helpAriaLabel: input.helpAriaLabel,
    onHelp: input.onHelp,
    ...(input.detail === undefined ? {} : { detail: input.detail }),
    ...(input.helpTitle ? { helpTitle: input.helpTitle } : {}),
    ...(input.disabled === undefined ? {} : { disabled: input.disabled }),
    ...(input.valueClassName ? { valueClassName: input.valueClassName } : {}),
  };
}
