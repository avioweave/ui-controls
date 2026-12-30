import type { AnalysisRunStatus } from './analysis-run-status.ts';
import {
  formatCount,
  formatNullableFixedNumber,
  formatPercent,
} from './format-number.ts';
import { formatDuration } from './format-duration.ts';

export function getAnalysisProgressRatio(processed: number, total: number) {
  return total > 0 ? processed / total : 1;
}

export function getAnalysisProgressLabel(
  status: AnalysisRunStatus,
  ratio: number
) {
  return status === 'complete' ? 'Complete' : formatPercent(ratio, 1);
}

export function getAnalysisEtaLabel(
  status: AnalysisRunStatus,
  etaMs: number | null
) {
  return status === 'complete' ? '0s' : formatDuration(etaMs);
}

export function getAnalysisProgress(input: {
  processed: number;
  total: number;
  status: AnalysisRunStatus;
  etaMs: number | null;
}) {
  const ratio = getAnalysisProgressRatio(input.processed, input.total);

  return {
    label: getAnalysisProgressLabel(input.status, ratio),
    processed: input.processed,
    total: input.total,
    etaLabel: getAnalysisEtaLabel(input.status, input.etaMs),
    ratio,
  };
}

export function getCommonRunMetrics(input: {
  processed: number;
  min: number | null;
  mean: number | null;
  max: number | null;
  elapsedMs: number;
  etaMs: number | null;
  status: AnalysisRunStatus;
}) {
  return [
    { label: 'Samples', value: formatCount(input.processed) },
    { label: 'Min', value: formatNullableFixedNumber(input.min, 6) },
    { label: 'Mean', value: formatNullableFixedNumber(input.mean, 6) },
    { label: 'Max', value: formatNullableFixedNumber(input.max, 6) },
    { label: 'Elapsed', value: formatDuration(input.elapsedMs) },
    {
      label: 'Remaining',
      value: getAnalysisEtaLabel(input.status, input.etaMs),
    },
  ];
}
