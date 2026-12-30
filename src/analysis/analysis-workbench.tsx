import type { AnalysisOption } from './analysis-types.ts';
import type { ReactNode } from 'react';
import { TestPanelHeader } from './test-panel-header.tsx';
import { TestTabs } from './test-tabs.tsx';
import './analysis-surface.css';

export function AnalysisWorkbench<T extends string>(props: {
  activeId: T;
  onSelect: (id: T) => void;
  options: readonly Pick<AnalysisOption<T>, 'id' | 'label'>[];
  title: string;
  description: ReactNode;
  inputs?: ReactNode;
  chart?: ReactNode;
  metrics?: ReactNode;
  assessments?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <>
      <section className="kglab-panel">
        <TestTabs
          activeId={props.activeId}
          onSelect={props.onSelect}
          options={props.options}
        />
      </section>
      <section className="kglab-panel">
        <TestPanelHeader title={props.title} description={props.description} />
        {props.inputs}
        {props.chart}
        {props.metrics}
        {props.assessments}
        {props.footer}
      </section>
    </>
  );
}
