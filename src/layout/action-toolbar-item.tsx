import type { ReactNode } from 'react';
import './toolbar.css';

export type ActionToolbarItem =
  | {
      key: string;
      type: 'button';
      ariaLabel: string;
      icon: ReactNode;
      onClick: () => void;
      title?: string;
      disabled?: boolean;
    }
  | {
      key: string;
      type: 'current-location';
      onClick: () => void;
      disabled?: boolean;
      ariaLabel?: string;
      title?: string;
    }
  | {
      key: string;
      type: 'info';
      onClick: () => void;
      disabled?: boolean;
      ariaLabel?: string;
      title?: string;
    }
  | {
      key: string;
      type: 'cycle';
      activeValue: string;
      values: readonly string[];
      onChange: (value: string) => void;
      getIcon: (value: string) => ReactNode;
      getLabel: (value: string) => string;
      ariaLabelPrefix: string;
      titlePrefix?: string;
      disabled?: boolean;
    };

export function createButtonToolbarItem(input: {
  key: string;
  ariaLabel: string;
  icon: ReactNode;
  onClick: () => void;
  title?: string;
  disabled?: boolean;
}): ActionToolbarItem {
  return {
    key: input.key,
    type: 'button',
    ariaLabel: input.ariaLabel,
    icon: input.icon,
    onClick: input.onClick,
    ...(input.title ? { title: input.title } : {}),
    ...(input.disabled === undefined ? {} : { disabled: input.disabled }),
  };
}

export function createCurrentLocationToolbarItem(input: {
  key: string;
  onClick: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
}): ActionToolbarItem {
  return {
    key: input.key,
    type: 'current-location',
    onClick: input.onClick,
    ...(input.disabled === undefined ? {} : { disabled: input.disabled }),
    ...(input.ariaLabel ? { ariaLabel: input.ariaLabel } : {}),
    ...(input.title ? { title: input.title } : {}),
  };
}

export function createHelpToolbarItem(input: {
  key: string;
  onClick: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
}): ActionToolbarItem {
  return createInfoToolbarItem(input);
}

export function createResetToolbarItem(input: {
  key: string;
  onClick: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
  icon?: ReactNode;
}): ActionToolbarItem {
  return createButtonToolbarItem({
    key: input.key,
    ariaLabel: input.ariaLabel ?? 'Reset view',
    title: input.title ?? input.ariaLabel ?? 'Reset view',
    icon: input.icon ?? '↺',
    onClick: input.onClick,
    ...(input.disabled === undefined ? {} : { disabled: input.disabled }),
  });
}

export function createPlayPauseToolbarItem(input: {
  key: string;
  paused: boolean;
  onClick: () => void;
  disabled?: boolean;
  playAriaLabel?: string;
  playTitle?: string;
  pauseAriaLabel?: string;
  pauseTitle?: string;
  playIcon?: ReactNode;
  pauseIcon?: ReactNode;
}): ActionToolbarItem {
  const isPaused = input.paused;

  return createButtonToolbarItem({
    key: input.key,
    ariaLabel: isPaused
      ? (input.playAriaLabel ?? 'Resume')
      : (input.pauseAriaLabel ?? 'Pause'),
    title: isPaused
      ? (input.playTitle ?? input.playAriaLabel ?? 'Resume')
      : (input.pauseTitle ?? input.pauseAriaLabel ?? 'Pause'),
    icon: isPaused ? (input.playIcon ?? '▶') : (input.pauseIcon ?? '⏸'),
    onClick: input.onClick,
    ...(input.disabled === undefined ? {} : { disabled: input.disabled }),
  });
}

function createInfoToolbarItem(input: {
  key: string;
  onClick: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  title?: string;
}): ActionToolbarItem {
  return {
    key: input.key,
    type: 'info',
    onClick: input.onClick,
    ...(input.disabled === undefined ? {} : { disabled: input.disabled }),
    ...(input.ariaLabel ? { ariaLabel: input.ariaLabel } : {}),
    ...(input.title ? { title: input.title } : {}),
  };
}

function createCycleToolbarItem<T extends string>(input: {
  key: string;
  activeValue: T;
  values: readonly T[];
  onChange: (value: T) => void;
  getIcon: (value: T) => ReactNode;
  getLabel: (value: T) => string;
  ariaLabelPrefix: string;
  titlePrefix?: string;
  disabled?: boolean;
}): ActionToolbarItem {
  return {
    key: input.key,
    type: 'cycle',
    activeValue: input.activeValue,
    values: input.values,
    onChange: (value) => input.onChange(value as T),
    getIcon: (value) => input.getIcon(value as T),
    getLabel: (value) => input.getLabel(value as T),
    ariaLabelPrefix: input.ariaLabelPrefix,
    ...(input.titlePrefix ? { titlePrefix: input.titlePrefix } : {}),
    ...(input.disabled === undefined ? {} : { disabled: input.disabled }),
  };
}

export function createMappedCycleToolbarItem<T extends string>(input: {
  key: string;
  activeValue: T;
  values: readonly T[];
  onChange: (value: T) => void;
  labels: Record<T, string>;
  icons: Record<T, ReactNode>;
  ariaLabelPrefix: string;
  titlePrefix?: string;
  disabled?: boolean;
}): ActionToolbarItem {
  return createCycleToolbarItem({
    key: input.key,
    activeValue: input.activeValue,
    values: input.values,
    onChange: input.onChange,
    getLabel: (value) => input.labels[value],
    getIcon: (value) => input.icons[value],
    ariaLabelPrefix: input.ariaLabelPrefix,
    ...(input.titlePrefix ? { titlePrefix: input.titlePrefix } : {}),
    ...(input.disabled === undefined ? {} : { disabled: input.disabled }),
  });
}

export function createSpeedCycleToolbarItem<
  T extends 'none' | 'slow' | 'medium' | 'fast',
>(input: {
  key: string;
  activeValue: T;
  values: readonly T[];
  onChange: (value: T) => void;
  ariaLabelPrefix: string;
  titlePrefix?: string;
  labelPrefix?: string;
  disabled?: boolean;
}): ActionToolbarItem {
  const labelPrefix = input.labelPrefix ?? 'mode';
  const labels = Object.fromEntries(
    input.values.map((value) => [value, `${labelPrefix} ${value}`])
  ) as Record<T, string>;

  return createMappedCycleToolbarItem({
    key: input.key,
    activeValue: input.activeValue,
    values: input.values,
    onChange: input.onChange,
    labels,
    icons: SPEED_CYCLE_ICON_MAP as Record<T, ReactNode>,
    ariaLabelPrefix: input.ariaLabelPrefix,
    ...(input.titlePrefix ? { titlePrefix: input.titlePrefix } : {}),
    ...(input.disabled === undefined ? {} : { disabled: input.disabled }),
  });
}

const SPEED_CYCLE_ICON_MAP = {
  none: '⏸',
  slow: '🐢',
  medium: '🛰',
  fast: '💫',
} as const satisfies Record<'none' | 'slow' | 'medium' | 'fast', ReactNode>;
