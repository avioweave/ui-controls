import type { AnalysisRunStatus } from '../utils/analysis-run-status.ts';
import { type ReactNode } from 'react';

export type AnalysisOption<TId extends string> = {
  id: TId;
  label: string;
  description: string;
};

export type AnalysisMetricItem = {
  label: ReactNode;
  value: ReactNode;
};

export type AnalysisAssessment = {
  summary: string;
  target: string;
  tone: 'good' | 'watch' | 'bad';
};

export type AnalysisProgressViewModel = {
  label: string;
  processed: number;
  total: number;
  etaLabel: string;
  ratio: number;
};

export type AnalysisWorkbenchProgressProps = AnalysisProgressViewModel & {
  unitLabel: string;
};

export type AnalysisWorkbenchViewModel<TId extends string> = {
  activeOption: AnalysisOption<TId>;
  progress: AnalysisProgressViewModel;
};

export type AnalysisResultSelection<TId extends string> = {
  metrics: readonly AnalysisMetricItem[];
  assessments: readonly AnalysisAssessment[];
  activeId: TId;
};

export type AnalysisProgressSource = {
  processed: number;
  total: number;
  status: AnalysisRunStatus;
  etaMs: number | null;
};

export type AnalysisInputRendererMap<TId extends string, TSharedProps> = Record<
  TId,
  (sharedProps: TSharedProps) => ReactNode
>;
