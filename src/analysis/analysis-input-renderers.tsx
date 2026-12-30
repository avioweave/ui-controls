import type { AnalysisInputRendererMap } from './analysis-types.ts';
import type { ReactNode } from 'react';
import { TestInputNote } from './test-input-note.tsx';
import { TestNumberInputField } from './test-number-input-field.tsx';
import './analysis-surface.css';

export function createTestNumberInputRenderer<TSharedProps>(input: {
  label: string;
  hint: string;
  min: number;
  max: number;
  step?: number;
  getValue: (sharedProps: TSharedProps) => number;
  getSetValue: (sharedProps: TSharedProps) => (value: number) => void;
}) {
  return (sharedProps: TSharedProps) => (
    <TestNumberInputField
      label={input.label}
      hint={input.hint}
      min={input.min}
      max={input.max}
      step={input.step ?? 1}
      value={input.getValue(sharedProps)}
      setValue={input.getSetValue(sharedProps)}
    />
  );
}

export function createTestInputNoteRenderer(note: ReactNode) {
  return () => <TestInputNote>{note}</TestInputNote>;
}

export function renderAnalysisInputRenderer<TId extends string, TSharedProps>(
  activeId: TId,
  renderers: AnalysisInputRendererMap<TId, TSharedProps>,
  sharedProps: TSharedProps
) {
  return renderers[activeId](sharedProps);
}
