import { NumberField } from '../form/number-field.tsx';
import { FieldGrid } from '../form/field-grid.tsx';
import type { ReactNode } from 'react';
import { SeedField } from '../form/seed-field.tsx';
import { ProgressSection } from './progress-section.tsx';
import type { ProgressViewModel } from './progress-view-model.tsx';
import './analysis-surface.css';

export function SeedSampleProgressSection(props: {
  title: string;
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
}) {
  return (
    <ProgressSection
      title={props.title}
      fields={
        <FieldGrid>
          <SeedField
            {...(props.seedLabel ? { label: props.seedLabel } : {})}
            value={props.seed}
            setValue={(value) => props.setSeed(Number(value))}
          />
          <NumberField
            label={props.sampleCountLabel ?? 'Sample count'}
            hint={props.sampleCountHint}
            value={props.sampleCount}
            setValue={props.setSampleCount}
            min={0}
            max={props.sampleCountMax}
            step={1}
          />
          {props.extraFields}
        </FieldGrid>
      }
      progress={props.progress}
    />
  );
}
