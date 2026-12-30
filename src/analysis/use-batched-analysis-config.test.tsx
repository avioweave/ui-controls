import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useBatchedAnalysisState } from './use-batched-analysis.ts';

const {
  getGeneratorDeadlineMock,
  shouldYieldToInputMock,
  stepGeneratorUntilDeadlineMock,
} = vi.hoisted(() => ({
  getGeneratorDeadlineMock: vi.fn<(frameBudgetMs: number) => number>(),
  shouldYieldToInputMock: vi.fn<() => boolean>(),
  stepGeneratorUntilDeadlineMock: vi.fn(),
}));

vi.mock('../hooks/progressive-generator.ts', () => ({
  getGeneratorDeadline: getGeneratorDeadlineMock,
  shouldYieldToInput: shouldYieldToInputMock,
  stepGeneratorUntilDeadline: stepGeneratorUntilDeadlineMock,
}));

describe('useBatchedAnalysisState config identity', () => {
  type GeneratorState = { total: number };

  function createTrackedGenerator(total: number) {
    function* tracked() {
      yield { processed: total, total };
      return { processed: total, total };
    }

    return Object.assign(tracked(), { total });
  }

  beforeEach(() => {
    vi.useFakeTimers();
    getGeneratorDeadlineMock.mockReset();
    getGeneratorDeadlineMock.mockReturnValue(75);
    shouldYieldToInputMock.mockReset();
    shouldYieldToInputMock.mockReturnValue(false);
    stepGeneratorUntilDeadlineMock.mockReset();
    stepGeneratorUntilDeadlineMock.mockImplementation(
      (generator: GeneratorState) => ({
        didYieldToInput: false,
        result: {
          done: true,
          value: {
            processed: generator.total,
            total: generator.total,
          },
        },
      })
    );

    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((callback: FrameRequestCallback) => {
        callback(0);
        return 1;
      })
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(window.performance, 'now').mockImplementation(() => 1_000);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('reuses a shallow-equal inline config object across rerenders', () => {
    const createInitialState = vi.fn((config: { total: number }) => ({
      elapsedMs: 0,
      etaMs: null,
      processed: 0,
      status: 'running' as const,
      total: config.total,
    }));
    const createGenerator = vi.fn((config: { total: number }) =>
      createTrackedGenerator(config.total)
    );
    const toTimedState = vi.fn(
      (
        nextState: { processed: number; total: number },
        status: 'running' | 'complete',
        elapsedMs: number,
        etaMs: number | null
      ) => ({
        ...nextState,
        status,
        elapsedMs,
        etaMs,
      })
    );

    const { rerender } = renderHook(
      ({ total }) =>
        useBatchedAnalysisState(
          { total },
          createInitialState,
          createGenerator,
          8,
          true,
          toTimedState
        ),
      {
        initialProps: { total: 20 },
      }
    );

    act(() => {
      vi.runOnlyPendingTimers();
    });

    expect(createGenerator).toHaveBeenCalledTimes(1);

    rerender({ total: 20 });

    expect(createGenerator).toHaveBeenCalledTimes(1);

    rerender({ total: 30 });

    expect(createGenerator).toHaveBeenCalledTimes(2);
  });
});
