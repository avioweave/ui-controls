import type { AnalysisOption } from './analysis-types.ts';
import type { DemoPageDefinition } from '../layout/demo-page-definition.tsx';
import { DemoPageLayout } from '../layout/demo-page-layout.tsx';
import type { ReactNode } from 'react';
import { TabbedPanel } from './tabbed-panel.tsx';
import './analysis-surface.css';

export function DemoTabbedLabPage<T extends string>(props: {
  demo: DemoPageDefinition;
  extraFunctions?: readonly string[];
  activeId: T;
  onSelect: (id: T) => void;
  options: readonly Pick<AnalysisOption<T>, 'id' | 'label'>[];
  dialog?: ReactNode;
  children: (activeId: T) => ReactNode;
}) {
  return (
    <DemoPageLayout
      demo={props.demo}
      {...(props.extraFunctions
        ? { extraFunctions: props.extraFunctions }
        : {})}
    >
      <TabbedPanel
        activeId={props.activeId}
        onSelect={props.onSelect}
        options={props.options}
      >
        {props.children}
      </TabbedPanel>
      {props.dialog}
    </DemoPageLayout>
  );
}
