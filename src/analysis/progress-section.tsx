import type { ReactNode } from 'react';
import { Section } from '../layout/panel.tsx';
import { ProgressMeter } from './progress-meter.tsx';
import type { ProgressViewModel } from './progress-view-model.tsx';
import './analysis-surface.css';

export function ProgressSection(props: {
  title: string;
  fields: ReactNode;
  progress: ProgressViewModel;
}) {
  return (
    <Section title={props.title}>
      {props.fields}
      <ProgressMeter {...props.progress} />
    </Section>
  );
}
