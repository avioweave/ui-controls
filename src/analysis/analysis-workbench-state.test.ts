import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getAnalysisWorkbenchProgressProps } from './analysis-workbench-progress-props.ts';
import {
  getAnalysisWorkbenchState,
  getAnalysisWorkbenchStateFromProgressSource,
  useAnalysisWorkbenchState,
  useAnalysisWorkbenchStateFromProgressSource,
} from './analysis-workbench-state.ts';

describe('analysis workbench state', () => {
  it('builds analysis workbench state and progress props', () => {
    const options = [
      {
        id: 'distribution',
        label: 'Distribution',
        description: 'Checks spread.',
      },
      {
        id: 'occupancy',
        label: 'Occupancy',
        description: 'Checks slots.',
      },
    ] as const;

    expect(
      getAnalysisWorkbenchState({
        options,
        activeId: 'occupancy',
        processed: 32,
        total: 64,
        status: 'complete',
        etaMs: 1_000,
      })
    ).toEqual({
      activeOption: options[1],
      progress: {
        label: 'Complete',
        processed: 32,
        total: 64,
        etaLabel: '0s',
        ratio: 0.5,
      },
    });

    expect(
      getAnalysisWorkbenchStateFromProgressSource({
        options,
        activeId: 'occupancy',
        progressSource: {
          processed: 32,
          total: 64,
          status: 'complete',
          etaMs: 1_000,
        },
      })
    ).toEqual({
      activeOption: options[1],
      progress: {
        label: 'Complete',
        processed: 32,
        total: 64,
        etaLabel: '0s',
        ratio: 0.5,
      },
    });

    expect(
      getAnalysisWorkbenchProgressProps(
        {
          label: '25.0%',
          processed: 128,
          total: 512,
          etaLabel: '30s',
          ratio: 0.25,
        },
        'samples'
      )
    ).toEqual({
      label: '25.0%',
      processed: 128,
      total: 512,
      etaLabel: '30s',
      ratio: 0.25,
      unitLabel: 'samples',
    });
  });
});

describe('analysis workbench hooks', () => {
  const options = [
    { id: 'hash', label: 'Hash', description: 'Seed hashing' },
    { id: 'noise', label: 'Noise', description: 'Noise fields' },
  ] as const;

  it('memoises workbench state across renders', () => {
    const input: {
      options: typeof options;
      activeId: 'hash' | 'noise';
      processed: number;
      total: number;
      status: 'running';
      etaMs: number | null;
    } = {
      options,
      activeId: 'hash',
      processed: 5,
      total: 10,
      status: 'running',
      etaMs: 1_000,
    };

    const { result, rerender } = renderHook(
      (props: typeof input) => useAnalysisWorkbenchState(props),
      { initialProps: input }
    );
    const first = result.current;

    rerender({ ...input });

    expect(result.current).toBe(first);
    expect(result.current.activeOption).toEqual(options[0]);

    rerender({ ...input, activeId: 'noise' });

    expect(result.current.activeOption).toEqual(options[1]);
  });

  it('memoises workbench state built from a progress source', () => {
    const progressSource = {
      processed: 5,
      total: 10,
      status: 'running' as const,
      etaMs: 1_000,
    };
    const input = { options, activeId: 'hash' as const, progressSource };

    const { result, rerender } = renderHook(
      (props: typeof input) =>
        useAnalysisWorkbenchStateFromProgressSource(props),
      { initialProps: input }
    );
    const first = result.current;

    rerender({ ...input });

    expect(result.current).toBe(first);
    expect(result.current.progress.processed).toBe(5);
  });
});
