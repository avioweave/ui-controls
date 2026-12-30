import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  getAnalysisResultSelection,
  useAnalysisResultSelection,
} from './analysis-result-selection.ts';

describe('analysis result selection', () => {
  it('builds result selections and renders active inputs', () => {
    expect(
      getAnalysisResultSelection({
        activeId: 'distribution',
        context: { samples: 128 },
        getMetrics: (activeId, context) => [
          {
            label: `${activeId} samples`,
            value: String(context.samples),
          },
        ],
        getAssessments: (activeId, context) => [
          {
            summary: `${activeId} looks healthy`,
            target: `${context.samples} samples processed`,
            tone: 'good',
          },
        ],
      })
    ).toEqual({
      activeId: 'distribution',
      metrics: [{ label: 'distribution samples', value: '128' }],
      assessments: [
        {
          summary: 'distribution looks healthy',
          target: '128 samples processed',
          tone: 'good',
        },
      ],
    });
  });
});

describe('useAnalysisResultSelection', () => {
  it('memoises result selections against their declared dependencies', () => {
    const getMetrics = vi.fn(() => [{ label: 'Count', value: '4' }]);
    const getAssessments = vi.fn(() => [
      { summary: 'Looks good', target: 'under 1', tone: 'good' as const },
    ]);
    const input = {
      activeId: 'hash' as const,
      context: { seed: 1 },
      getMetrics,
      getAssessments,
      dependencies: [1],
    };

    const { result, rerender } = renderHook(
      (props: typeof input) => useAnalysisResultSelection(props),
      { initialProps: input }
    );

    rerender({ ...input });

    expect(getMetrics).toHaveBeenCalledTimes(1);
    expect(result.current.activeId).toBe('hash');

    rerender({ ...input, dependencies: [2] });

    expect(getMetrics).toHaveBeenCalledTimes(2);
    expect(getAssessments).toHaveBeenCalledTimes(2);
  });
});
