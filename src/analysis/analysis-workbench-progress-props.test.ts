import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  getAnalysisWorkbenchProgressProps,
  useAnalysisWorkbenchProgressProps,
} from './analysis-workbench-progress-props.ts';

describe('getAnalysisWorkbenchProgressProps', () => {
  it('carries the view model through with its unit label', () => {
    const props = getAnalysisWorkbenchProgressProps(
      {
        label: 'Sampling',
        processed: 2,
        total: 4,
        etaLabel: 'soon',
        ratio: 0.5,
      },
      'samples'
    );

    expect(props).toMatchObject({
      label: 'Sampling',
      processed: 2,
      total: 4,
      unitLabel: 'samples',
      ratio: 0.5,
    });
  });
});

describe('useAnalysisWorkbenchProgressProps', () => {
  it('memoises the progress props against the view model', () => {
    const progress = {
      label: 'Running',
      processed: 5,
      total: 10,
      etaLabel: '1s',
      ratio: 0.5,
    };

    const { result, rerender } = renderHook(
      (props: { progress: typeof progress; unitLabel: string }) =>
        useAnalysisWorkbenchProgressProps(props.progress, props.unitLabel),
      { initialProps: { progress, unitLabel: 'samples' } }
    );
    const first = result.current;

    rerender({ progress, unitLabel: 'samples' });

    expect(result.current).toBe(first);
    expect(result.current.unitLabel).toBe('samples');
  });
});
