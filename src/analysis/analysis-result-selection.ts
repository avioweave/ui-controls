import { useMemo, type DependencyList } from 'react';
import type {
  AnalysisAssessment,
  AnalysisMetricItem,
  AnalysisResultSelection,
} from './analysis-types.ts';

export function getAnalysisResultSelection<
  TId extends string,
  TContext,
>(input: {
  activeId: TId;
  context: TContext;
  getMetrics: (
    activeId: TId,
    context: TContext
  ) => readonly AnalysisMetricItem[];
  getAssessments: (
    activeId: TId,
    context: TContext
  ) => readonly AnalysisAssessment[];
}): AnalysisResultSelection<TId> {
  return {
    metrics: input.getMetrics(input.activeId, input.context),
    assessments: input.getAssessments(input.activeId, input.context),
    activeId: input.activeId,
  };
}

export function useAnalysisResultSelection<
  TId extends string,
  TContext,
>(input: {
  activeId: TId;
  context: TContext;
  getMetrics: (
    activeId: TId,
    context: TContext
  ) => readonly AnalysisMetricItem[];
  getAssessments: (
    activeId: TId,
    context: TContext
  ) => readonly AnalysisAssessment[];
  dependencies: DependencyList;
}) {
  return useMemo(
    () => getAnalysisResultSelection(input),
    [input.activeId, ...input.dependencies]
  );
}
