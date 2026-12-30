import type { AnalysisAssessment, AnalysisOption } from './analysis-types.ts';
import type { ReactNode, RefObject } from 'react';
import type { ProgressViewModel } from './progress-view-model.tsx';
import { SeedSampleAnalysisWorkbench } from './seed-sample-analysis-workbench.tsx';
import './analysis-surface.css';

export function SeedSampleAnalysisRouteWorkbench<T extends string>(props: {
  activeId: T;
  onSelect: (id: T) => void;
  options: readonly Pick<AnalysisOption<T>, 'id' | 'label'>[];
  activeOption: AnalysisOption<T>;
  seedLabel?: string;
  seed: number;
  setSeed: (value: number) => void;
  sampleCountLabel?: string;
  sampleCount: number;
  setSampleCount: (value: number) => void;
  sampleCountHint: string;
  sampleCountMax: number;
  progress: ProgressViewModel;
  extraFields?: ReactNode;
  extraInputs?: ReactNode;
  chartFrameRef?: RefObject<HTMLDivElement | null>;
  chart: ReactNode;
  metrics: readonly { label: ReactNode; value: ReactNode }[];
  assessments: readonly AnalysisAssessment[];
  assessmentIdPrefix: string;
  footer?: ReactNode;
}) {
  return (
    <SeedSampleAnalysisWorkbench
      activeId={props.activeId}
      onSelect={props.onSelect}
      options={props.options}
      title={props.activeOption.label}
      description={props.activeOption.description}
      {...(props.seedLabel ? { seedLabel: props.seedLabel } : {})}
      seed={props.seed}
      setSeed={props.setSeed}
      {...(props.sampleCountLabel
        ? { sampleCountLabel: props.sampleCountLabel }
        : {})}
      sampleCount={props.sampleCount}
      setSampleCount={props.setSampleCount}
      sampleCountHint={props.sampleCountHint}
      sampleCountMax={props.sampleCountMax}
      progress={props.progress}
      {...(props.extraFields ? { extraFields: props.extraFields } : {})}
      {...(props.extraInputs ? { extraInputs: props.extraInputs } : {})}
      {...(props.chartFrameRef ? { chartFrameRef: props.chartFrameRef } : {})}
      chart={props.chart}
      metrics={props.metrics}
      assessments={props.assessments}
      assessmentIdPrefix={props.assessmentIdPrefix}
      footer={props.footer}
    />
  );
}
