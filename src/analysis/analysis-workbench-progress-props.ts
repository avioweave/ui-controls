import { useMemo } from 'react';
import type {
  AnalysisProgressViewModel,
  AnalysisWorkbenchProgressProps,
} from './analysis-types.ts';

export function getAnalysisWorkbenchProgressProps(
  progress: AnalysisProgressViewModel,
  unitLabel: string
): AnalysisWorkbenchProgressProps {
  return {
    ...progress,
    unitLabel,
  };
}

export function useAnalysisWorkbenchProgressProps(
  progress: AnalysisProgressViewModel,
  unitLabel: string
) {
  return useMemo(
    () => getAnalysisWorkbenchProgressProps(progress, unitLabel),
    [progress, unitLabel]
  );
}
