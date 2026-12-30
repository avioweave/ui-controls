import type { AnalysisAssessment, AnalysisOption } from './analysis-types.ts';
import { MetricList } from '../layout/metric-list.tsx';
import type { ReactNode } from 'react';
import { AnalysisWorkbench } from './analysis-workbench.tsx';
import { AssessmentList } from './assessment-list.tsx';
import './analysis-surface.css';

export function TestAnalysisWorkbench<T extends string>(props: {
  activeId: T;
  onSelect: (id: T) => void;
  options: readonly Pick<AnalysisOption<T>, 'id' | 'label'>[];
  title: string;
  description: ReactNode;
  inputs?: ReactNode;
  chart: ReactNode;
  metrics: readonly { label: ReactNode; value: ReactNode }[];
  assessments: readonly AnalysisAssessment[];
  assessmentIdPrefix: string;
  footer?: ReactNode;
}) {
  return (
    <AnalysisWorkbench
      activeId={props.activeId}
      onSelect={props.onSelect}
      options={props.options}
      title={props.title}
      description={props.description}
      inputs={props.inputs}
      chart={props.chart}
      metrics={<MetricList items={props.metrics} />}
      assessments={
        <AssessmentList
          idPrefix={props.assessmentIdPrefix}
          items={props.assessments}
        />
      }
      footer={props.footer}
    />
  );
}
