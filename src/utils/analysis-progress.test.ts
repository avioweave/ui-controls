// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  getAnalysisEtaLabel,
  getAnalysisProgress,
  getAnalysisProgressLabel,
  getAnalysisProgressRatio,
  getCommonRunMetrics,
} from './analysis-progress.ts';

describe('analysis-progress', () => {
  it('formats progress labels, progress payloads, and common run metrics', () => {
    expect(getAnalysisProgressRatio(25, 100)).toBe(0.25);
    expect(getAnalysisProgressRatio(0, 0)).toBe(1);
    expect(getAnalysisProgressLabel('running', 0.25)).toBe('25.0%');
    expect(getAnalysisProgressLabel('complete', 0.25)).toBe('Complete');
    expect(getAnalysisEtaLabel('running', 12_345)).toBe('13s');
    expect(getAnalysisEtaLabel('complete', 12_345)).toBe('0s');

    expect(
      getAnalysisProgress({
        processed: 128,
        total: 512,
        status: 'running',
        etaMs: 30_000,
      })
    ).toEqual({
      label: '25.0%',
      processed: 128,
      total: 512,
      etaLabel: '30s',
      ratio: 0.25,
    });

    expect(
      getCommonRunMetrics({
        processed: 128,
        min: 0.125,
        mean: 0.5,
        max: 0.875,
        elapsedMs: 9_500,
        etaMs: 30_000,
        status: 'running',
      })
    ).toEqual([
      { label: 'Samples', value: '128' },
      { label: 'Min', value: '0.125000' },
      { label: 'Mean', value: '0.500000' },
      { label: 'Max', value: '0.875000' },
      { label: 'Elapsed', value: '10s' },
      { label: 'Remaining', value: '30s' },
    ]);
  });
});
