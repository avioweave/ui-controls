import { type ReactNode } from 'react';
import {
  formatCount,
  formatFixedNumber,
  formatNullableFixedNumber,
  formatPercent,
} from '../utils/format-number.ts';
import type { AnalysisMetricItem } from './analysis-types.ts';

export function createMetricItem(
  label: ReactNode,
  value: ReactNode
): AnalysisMetricItem {
  return { label, value };
}

export function createCountMetricItem(label: ReactNode, value: number) {
  return createMetricItem(label, formatCount(value));
}

export function createFixedMetricItem(
  label: ReactNode,
  value: number,
  fractionDigits: number
) {
  return createMetricItem(label, formatFixedNumber(value, fractionDigits));
}

export function createNullableFixedMetricItem(
  label: ReactNode,
  value: number | null,
  fractionDigits: number
) {
  return createMetricItem(
    label,
    formatNullableFixedNumber(value, fractionDigits)
  );
}

export function createPercentMetricItem(
  label: ReactNode,
  value: number,
  fractionDigits: number
) {
  return createMetricItem(label, formatPercent(value, fractionDigits));
}
