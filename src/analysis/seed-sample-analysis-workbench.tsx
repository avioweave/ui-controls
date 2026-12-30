import type { AnalysisAssessment, AnalysisOption } from './analysis-types.ts';
import type { ReactNode, RefObject } from 'react';
import { ChartFrame } from './chart-frame.tsx';
import type { ProgressViewModel } from './progress-view-model.tsx';
import { SeedSampleProgressSection } from './seed-sample-progress-section.tsx';
import { TestAnalysisWorkbench } from './test-analysis-workbench.tsx';
import './analysis-surface.css';

export function SeedSampleAnalysisWorkbench<T extends string>(props: {
  activeId: T;
  onSelect: (id: T) => void;
  options: readonly Pick<AnalysisOption<T>, 'id' | 'label'>[];
  title: string;
  description: ReactNode;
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
  runControlsTitle?: string;
  footer?: ReactNode;
}) {
  return (
    <TestAnalysisWorkbench
      activeId={props.activeId}
      onSelect={props.onSelect}
      options={props.options}
      title={props.title}
      description={props.description}
      inputs={
        <>
          <SeedSampleProgressSection
            title={props.runControlsTitle ?? 'Run Controls'}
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
          />
          {props.extraInputs}
        </>
      }
      chart={
        <ChartFrame
          {...(props.chartFrameRef ? { frameRef: props.chartFrameRef } : {})}
        >
          {props.chart}
        </ChartFrame>
      }
      metrics={props.metrics}
      assessments={props.assessments}
      assessmentIdPrefix={props.assessmentIdPrefix}
      footer={props.footer}
    />
  );
}
