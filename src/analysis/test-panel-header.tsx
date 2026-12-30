import { PanelCopy } from '../layout/panel-copy.tsx';
import type { ReactNode } from 'react';
import './analysis-surface.css';

export function TestPanelHeader(props: {
  title: string;
  description: ReactNode;
}) {
  return (
    <div className="kglab-panel-header">
      <div>
        <h3 className="kglab-panel-title">{props.title}</h3>
        <PanelCopy>{props.description}</PanelCopy>
      </div>
    </div>
  );
}
