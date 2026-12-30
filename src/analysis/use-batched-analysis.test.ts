import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useBatchedAnalysisState } from './use-batched-analysis.ts';

const { startTransitionMock, useEffectMock, useRefMock, useStateMock } =
  vi.hoisted(() => ({
    startTransitionMock: vi.fn<(callback: () => void) => void>(),
    useEffectMock:
      vi.fn<
        (
          effect: () => void | (() => void),
          dependencies: readonly unknown[]
        ) => void
      >(),
    useRefMock: vi.fn<<TValue>(value: TValue) => { current: TValue }>(),
    useStateMock:
      vi.fn<
        <TValue>(
          initialValue: TValue | (() => TValue)
        ) => [TValue, (value: TValue) => void]
      >(),
  }));

const {
  getGeneratorDeadlineMock,
  shouldYieldToInputMock,
  stepGeneratorUntilDeadlineMock,
} = vi.hoisted(() => ({
  getGeneratorDeadlineMock: vi.fn<(frameBudgetMs: number) => number>(),
  shouldYieldToInputMock: vi.fn<() => boolean>(),
  stepGeneratorUntilDeadlineMock: vi.fn(),
}));

vi.mock('react', () => ({
  startTransition: startTransitionMock,
  useEffect: useEffectMock,
  useRef: useRefMock,
  useState: useStateMock,
}));

vi.mock('../hooks/progressive-generator.ts', () => ({
  getGeneratorDeadline: getGeneratorDeadlineMock,
  shouldYieldToInput: shouldYieldToInputMock,
  stepGeneratorUntilDeadline: stepGeneratorUntilDeadlineMock,
}));

// Pin the browser timer signatures; Node's global types widen them when present.
type BrowserSetTimeout = (
  handler: TimerHandler,
  timeout?: number,
  ...args: unknown[]
) => number;
type BrowserClearTimeout = (id?: number) => void;

describe('use-batched-analysis', () => {
  type AnalysisState = {
    elapsedMs: number;
    etaMs: number | null;
    processed: number;
    status: 'running' | 'complete';
    total: number;
  };

  let cleanup: (() => void) | void;
  let timeoutCallback: (() => void) | null;
  let animationCallback: (() => void) | null;
  let nowValues: number[];
  let setState: ReturnType<typeof vi.fn<(value: unknown) => void>>;
  let setTimeoutMock: BrowserSetTimeout;
  let clearTimeoutMock: BrowserClearTimeout;
  let requestAnimationFrameMock: typeof window.requestAnimationFrame;
  let cancelAnimationFrameMock: typeof window.cancelAnimationFrame;

  function isInitializer<TValue>(
    value: TValue | (() => TValue)
  ): value is () => TValue {
    return typeof value === 'function';
  }

  function invokeInitializer<TValue>(
    initialValue: TValue | (() => TValue)
  ): TValue {
    if (isInitializer(initialValue)) {
      return initialValue();
    }

    return initialValue;
  }

  beforeEach(() => {
    cleanup = undefined;
    timeoutCallback = null;
    animationCallback = null;
    nowValues = [100, 900, 1_200];
    setState = vi.fn();

    startTransitionMock.mockReset();
    startTransitionMock.mockImplementation((callback) => {
      callback();
    });
    useEffectMock.mockReset();
    useEffectMock.mockImplementation((effect) => {
      cleanup = effect();
    });
    useRefMock.mockReset();
    useRefMock.mockImplementation((value) => ({ current: value }));
    useStateMock.mockReset();
    useStateMock.mockImplementationOnce((initialValue: unknown) => [
      invokeInitializer(initialValue),
      setState,
    ]);

    getGeneratorDeadlineMock.mockReset();
    getGeneratorDeadlineMock.mockReturnValue(75);
    shouldYieldToInputMock.mockReset();
    shouldYieldToInputMock.mockReturnValue(false);
    stepGeneratorUntilDeadlineMock.mockReset();

    setTimeoutMock = vi.fn<BrowserSetTimeout>((callback) => {
      if (typeof callback === 'function') {
        timeoutCallback = callback as () => void;
      }
      return 17;
    });
    clearTimeoutMock = vi.fn<BrowserClearTimeout>(() => undefined);
    requestAnimationFrameMock = vi.fn<typeof window.requestAnimationFrame>(
      (callback) => {
        animationCallback = () => {
          callback(0);
        };
        return 23;
      }
    );
    cancelAnimationFrameMock = vi.fn<typeof window.cancelAnimationFrame>(
      () => undefined
    );

    // Stubbed rather than assigned: `typeof window.setTimeout` widens when Node
    // globals are present, so a direct assignment needs a cast that is redundant
    // without them. `vi.stubGlobal` takes `unknown` and typechecks either way.
    vi.stubGlobal('setTimeout', setTimeoutMock);
    vi.stubGlobal('clearTimeout', clearTimeoutMock);
    window.requestAnimationFrame = requestAnimationFrameMock;
    window.cancelAnimationFrame = cancelAnimationFrameMock;
    window.performance.now = vi.fn(() => nowValues.shift() ?? 1_200);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does not let the caller's callbacks restart the run", () => {
    // The run holds a generator that publishes through `setState`, so a restart
    // per render is a restart *loop*: render, restart, generator from zero,
    // publish, render. A caller who writes the callbacks inline - the ordinary
    // way to write them - exhausted the heap rather than degrading. The three
    // callbacks are behaviour, not input, so they belong in refs.
    const config = { seed: 1 };
    const createInitialState = vi.fn(() => ({
      elapsedMs: 0,
      etaMs: null,
      processed: 0,
      status: 'running' as const,
      total: 10,
    }));

    useBatchedAnalysisState(
      config,
      createInitialState,
      vi.fn(function* () {
        yield { processed: 0, total: 0 };
        return { processed: 0, total: 0 };
      }) as never,
      8,
      false,
      vi.fn() as never
    );

    const dependencies = useEffectMock.mock.calls.at(-1)?.[1] ?? [];

    for (const dependency of dependencies) {
      expect(typeof dependency).not.toBe('function');
    }

    // `config` stays: a new configuration still starts a new run. The hook now
    // normalises shallow-equal object literals before they reach the effect, so
    // the common inline-object call site does not turn published progress into a
    // restart loop.
    expect(dependencies).toContain(config);
    expect(dependencies).not.toContain(createInitialState);
  });

  it('resets state when disabled', () => {
    const createInitialState = vi.fn(() => ({
      elapsedMs: 0,
      etaMs: null,
      processed: 0,
      status: 'running' as const,
      total: 10,
    }));

    const state = useBatchedAnalysisState(
      { seed: 1 },
      createInitialState,
      vi.fn<
        (config: {
          seed: number;
        }) => Generator<
          { processed: number; total: number },
          { processed: number; total: number },
          void
        >
      >(),
      8,
      false,
      vi.fn<
        (
          nextState: { processed: number; total: number },
          status: 'running' | 'complete',
          elapsedMs: number,
          etaMs: number | null
        ) => {
          elapsedMs: number;
          etaMs: number | null;
          processed: number;
          status: 'running' | 'complete';
          total: number;
        }
      >()
    );

    expect(state).toEqual({
      elapsedMs: 0,
      etaMs: null,
      processed: 0,
      status: 'running',
      total: 10,
    });
    expect(createInitialState).toHaveBeenCalledTimes(2);
    expect(setState).toHaveBeenCalledWith({
      elapsedMs: 0,
      etaMs: null,
      processed: 0,
      status: 'running',
      total: 10,
    });
  });

  it('publishes the completed state when generator finishes', () => {
    const config = { seed: 1 };
    const initialState: AnalysisState = {
      elapsedMs: 0,
      etaMs: null,
      processed: 0,
      status: 'running',
      total: 10,
    };
    const finalState: AnalysisState = {
      elapsedMs: 800,
      etaMs: null,
      processed: 10,
      status: 'complete',
      total: 10,
    };
    const generator = {
      next: vi.fn(() => ({
        done: true as const,
        value: {
          processed: 10,
          total: 10,
        },
      })),
      [Symbol.iterator]() {
        return this;
      },
    } as unknown as Generator<
      { processed: number; total: number },
      { processed: number; total: number },
      void
    >;
    const createInitialState = vi.fn(() => initialState);
    const createGenerator = vi.fn(() => generator);
    const toTimedState = vi.fn(() => finalState);

    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: false,
      result: {
        done: true,
        value: {
          processed: 10,
          total: 10,
        },
      },
    });

    const state = useBatchedAnalysisState(
      config,
      createInitialState,
      createGenerator,
      8,
      true,
      toTimedState
    );

    expect(state).toEqual(initialState);
    timeoutCallback?.();
    animationCallback?.();

    expect(createGenerator).toHaveBeenCalledWith(config);
    expect(getGeneratorDeadlineMock).toHaveBeenCalledWith(8);
    expect(stepGeneratorUntilDeadlineMock).toHaveBeenCalledWith(generator, {
      deadlineMs: 75,
      maxSteps: 1,
      shouldYieldToInput: shouldYieldToInputMock,
    });
    expect(toTimedState).toHaveBeenCalledWith(
      {
        processed: 10,
        total: 10,
      },
      'complete',
      800,
      null
    );
    expect(setState).toHaveBeenLastCalledWith(finalState);
  });

  it('cleans up a pending timeout', () => {
    const createInitialState = vi.fn(() => ({
      elapsedMs: 0,
      etaMs: null,
      processed: 0,
      status: 'running' as const,
      total: 10,
    }));

    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: false,
      result: undefined,
    });

    useBatchedAnalysisState(
      { seed: 1 },
      createInitialState,
      vi.fn(() =>
        (function* () {
          yield {
            processed: 1,
            total: 10,
          };
          return {
            processed: 10,
            total: 10,
          };
        })()
      ),
      8,
      true,
      vi.fn()
    );

    cleanup?.();

    expect(clearTimeoutMock).toHaveBeenCalledWith(17);
    expect(cancelAnimationFrameMock).not.toHaveBeenCalled();
  });

  it('cleans up a pending animation frame', () => {
    const createInitialState = vi.fn(() => ({
      elapsedMs: 0,
      etaMs: null,
      processed: 0,
      status: 'running' as const,
      total: 10,
    }));

    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: false,
      result: undefined,
    });

    useBatchedAnalysisState(
      { seed: 1 },
      createInitialState,
      vi.fn(() =>
        (function* () {
          yield {
            processed: 1,
            total: 10,
          };
          return {
            processed: 10,
            total: 10,
          };
        })()
      ),
      8,
      true,
      vi.fn()
    );

    timeoutCallback?.();
    cleanup?.();

    expect(cancelAnimationFrameMock).toHaveBeenCalledWith(23);
  });
  it('publishes running progress, estimates the remaining time, and trims the window', () => {
    nowValues = [
      1_000, 2_000, 2_000, 3_000, 3_000, 20_000, 20_000, 21_000, 21_000, 21_100,
      22_000,
    ];

    const initialState: AnalysisState = {
      elapsedMs: 0,
      etaMs: null,
      processed: 0,
      status: 'running',
      total: 10,
    };
    const toTimedState = vi.fn(
      (
        nextState: { processed: number; total: number },
        status: 'running' | 'complete',
        elapsedMs: number,
        etaMs: number | null
      ): AnalysisState => ({ ...nextState, status, elapsedMs, etaMs })
    );

    stepGeneratorUntilDeadlineMock
      .mockReturnValueOnce({
        didYieldToInput: false,
        result: { done: false, value: { processed: 2, total: 10 } },
      })
      .mockReturnValueOnce({
        didYieldToInput: true,
        result: { done: false, value: { processed: 5, total: 10 } },
      })
      .mockReturnValueOnce({
        didYieldToInput: false,
        result: { done: false, value: { processed: 5, total: 10 } },
      })
      .mockReturnValueOnce({
        didYieldToInput: false,
        result: { done: false, value: { processed: 5, total: 10 } },
      })
      .mockReturnValueOnce({
        didYieldToInput: false,
        result: { done: false, value: { processed: 8, total: 10 } },
      })
      .mockReturnValueOnce({
        didYieldToInput: false,
        result: { done: true, value: { processed: 10, total: 10 } },
      });

    useBatchedAnalysisState(
      { seed: 1 },
      vi.fn(() => initialState),
      vi.fn(() =>
        (function* () {
          yield { processed: 0, total: 10 };
          return { processed: 10, total: 10 };
        })()
      ),
      8,
      true,
      toTimedState
    );

    const runStep = () => {
      timeoutCallback?.();
      animationCallback?.();
    };

    runStep();

    expect(toTimedState).toHaveBeenLastCalledWith(
      { processed: 2, total: 10 },
      'running',
      1_000,
      null
    );

    runStep();

    expect(toTimedState).toHaveBeenLastCalledWith(
      { processed: 5, total: 10 },
      'running',
      2_000,
      (5 / 3) * 1_000
    );

    runStep();

    expect(toTimedState).toHaveBeenLastCalledWith(
      { processed: 5, total: 10 },
      'running',
      19_000,
      null
    );

    runStep();

    expect(toTimedState).toHaveBeenLastCalledWith(
      { processed: 5, total: 10 },
      'running',
      20_000,
      null
    );

    const publishCount = toTimedState.mock.calls.length;

    runStep();

    expect(toTimedState).toHaveBeenCalledTimes(publishCount);

    runStep();

    expect(toTimedState).toHaveBeenLastCalledWith(
      { processed: 10, total: 10 },
      'complete',
      21_000,
      0
    );
  });

  it('retries later when a step produces no result', () => {
    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: false,
      result: undefined,
    });

    useBatchedAnalysisState(
      { seed: 1 },
      vi.fn(() => ({
        elapsedMs: 0,
        etaMs: null,
        processed: 0,
        status: 'running' as const,
        total: 10,
      })),
      vi.fn(() =>
        (function* () {
          yield { processed: 0, total: 10 };
          return { processed: 10, total: 10 };
        })()
      ),
      8,
      true,
      vi.fn()
    );

    (setTimeoutMock as ReturnType<typeof vi.fn>).mockClear();
    timeoutCallback?.();
    animationCallback?.();

    expect(setTimeoutMock).toHaveBeenLastCalledWith(expect.any(Function), 16);
  });

  it('stops stepping once the effect has been cleaned up', () => {
    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: false,
      result: { done: true, value: { processed: 10, total: 10 } },
    });

    const toTimedState = vi.fn();

    useBatchedAnalysisState(
      { seed: 1 },
      vi.fn(() => ({
        elapsedMs: 0,
        etaMs: null,
        processed: 0,
        status: 'running' as const,
        total: 10,
      })),
      vi.fn(() =>
        (function* () {
          yield { processed: 0, total: 10 };
          return { processed: 10, total: 10 };
        })()
      ),
      8,
      true,
      toTimedState
    );

    const pendingTimeout = timeoutCallback;
    cleanup?.();
    pendingTimeout?.();
    animationCallback?.();

    expect(toTimedState).not.toHaveBeenCalled();
  });
});
