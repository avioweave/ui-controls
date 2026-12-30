import type { AnalysisRunStatus } from '../utils/analysis-run-status.ts';
import { getAnalysisProgress } from '../utils/analysis-progress.ts';
import { getOptionById } from '../utils/options.ts';
import { useMemo } from 'react';
import type {
  AnalysisOption,
  AnalysisProgressSource,
  AnalysisWorkbenchViewModel,
} from './analysis-types.ts';

export function getAnalysisWorkbenchState<
  TOption extends AnalysisOption<string>,
>(input: {
  options: readonly TOption[];
  activeId: TOption['id'];
  processed: number;
  total: number;
  status: AnalysisRunStatus;
  etaMs: number | null;
}): AnalysisWorkbenchViewModel<TOption['id']> {
  return {
    activeOption: getOptionById(input.options, input.activeId),
    progress: getAnalysisProgress({
      processed: input.processed,
      total: input.total,
      status: input.status,
      etaMs: input.etaMs,
    }),
  } as const;
}

export function useAnalysisWorkbenchState<
  TOption extends AnalysisOption<string>,
>(input: {
  options: readonly TOption[];
  activeId: TOption['id'];
  processed: number;
  total: number;
  status: AnalysisRunStatus;
  etaMs: number | null;
}) {
  return useMemo(
    () => getAnalysisWorkbenchState(input),
    [
      input.activeId,
      input.etaMs,
      input.options,
      input.processed,
      input.status,
      input.total,
    ]
  );
}

export function getAnalysisWorkbenchStateFromProgressSource<
  TOption extends AnalysisOption<string>,
>(input: {
  options: readonly TOption[];
  activeId: TOption['id'];
  progressSource: AnalysisProgressSource;
}) {
  return getAnalysisWorkbenchState({
    options: input.options,
    activeId: input.activeId,
    processed: input.progressSource.processed,
    total: input.progressSource.total,
    status: input.progressSource.status,
    etaMs: input.progressSource.etaMs,
  });
}

export function useAnalysisWorkbenchStateFromProgressSource<
  TOption extends AnalysisOption<string>,
>(input: {
  options: readonly TOption[];
  activeId: TOption['id'];
  progressSource: AnalysisProgressSource;
}) {
  return useMemo(
    () => getAnalysisWorkbenchStateFromProgressSource(input),
    [input.activeId, input.options, input.progressSource]
  );
}
