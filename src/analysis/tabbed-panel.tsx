import type { AnalysisOption } from './analysis-types.ts';
import type { ReactNode } from 'react';
import { useId } from 'react';
import { TestTabs } from './test-tabs.tsx';
import './analysis-surface.css';

export function TabbedPanel<T extends string>(props: {
  activeId: T;
  onSelect: (id: T) => void;
  options: readonly Pick<AnalysisOption<T>, 'id' | 'label'>[];
  children: (activeId: T) => ReactNode;
}) {
  const idPrefix = useId();
  const panelId = `${idPrefix}-panel`;
  const activeTabId = `${idPrefix}-tab-${props.activeId}`;

  return (
    <section className="panel kglab-tabbed-panel">
      <TestTabs
        activeId={props.activeId}
        onSelect={props.onSelect}
        options={props.options}
        panelId={panelId}
        idPrefix={idPrefix}
      />
      <div
        id={panelId}
        className="kglab-tabbed-panel-body"
        role="tabpanel"
        aria-labelledby={activeTabId}
      >
        {props.children(props.activeId)}
      </div>
    </section>
  );
}
