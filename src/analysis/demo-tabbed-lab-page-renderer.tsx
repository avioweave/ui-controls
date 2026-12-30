import type { AnalysisOption } from './analysis-types.ts';
import type { DemoPageDefinition } from '../layout/demo-page-definition.tsx';
import type { ReactNode } from 'react';
import { DemoTabbedLabPage } from './demo-tabbed-lab-page.tsx';
import './analysis-surface.css';

export function DemoTabbedLabPageRenderer<T extends string>(props: {
  demo: DemoPageDefinition;
  extraFunctions?: readonly string[];
  activeId: T;
  onSelect: (id: T) => void;
  options: readonly Pick<AnalysisOption<T>, 'id' | 'label'>[];
  dialog?: ReactNode;
  renderers: Record<T, () => ReactNode>;
}) {
  return (
    <DemoTabbedLabPage
      demo={props.demo}
      activeId={props.activeId}
      onSelect={props.onSelect}
      options={props.options}
      {...(props.dialog ? { dialog: props.dialog } : {})}
      {...(props.extraFunctions
        ? { extraFunctions: props.extraFunctions }
        : {})}
    >
      {(activeId) => props.renderers[activeId]()}
    </DemoTabbedLabPage>
  );
}
