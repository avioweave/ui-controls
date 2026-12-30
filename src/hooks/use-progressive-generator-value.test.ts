import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProgressiveGeneratorValue } from './use-progressive-generator-value.ts';

const {
  startTransitionMock,
  useEffectMock,
  useLatestRefMock,
  useRefMock,
  useStateMock,
} = vi.hoisted(() => ({
  startTransitionMock: vi.fn<(callback: () => void) => void>(),
  useEffectMock:
    vi.fn<
      (
        effect: () => void | (() => void),
        dependencies: readonly unknown[]
      ) => void
    >(),
  useLatestRefMock: vi.fn<<TValue>(value: TValue) => { current: TValue }>(),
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

vi.mock('./use-latest-ref.ts', () => ({
  useLatestRef: useLatestRefMock,
}));

vi.mock('./progressive-generator.ts', () => ({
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

describe('use-progressive-generator-value', () => {
  let cleanup: (() => void) | void;
  let timeoutCallback: (() => void) | null;
  let latestValue: string;
  let latestPending: boolean;
  let setValue: ReturnType<typeof vi.fn<(value: unknown) => void>>;
  let setPending: ReturnType<typeof vi.fn<(value: unknown) => void>>;
  let setTimeoutMock: BrowserSetTimeout;
  let clearTimeoutMock: BrowserClearTimeout;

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
    latestValue = 'initial';
    latestPending = true;
    setValue = vi.fn((value: unknown) => {
      latestValue = String(value);
    });
    setPending = vi.fn((value: unknown) => {
      latestPending = Boolean(value);
    });

    startTransitionMock.mockReset();
    startTransitionMock.mockImplementation((callback) => {
      callback();
    });
    useEffectMock.mockReset();
    useEffectMock.mockImplementation((effect) => {
      cleanup = effect();
    });
    useLatestRefMock.mockReset();
    useLatestRefMock.mockImplementation((value) => ({ current: value }));
    useRefMock.mockReset();
    useRefMock.mockImplementation((value) => ({ current: value }));
    useStateMock.mockReset();
    useStateMock
      .mockImplementationOnce((initialValue: unknown) => [
        invokeInitializer(initialValue),
        setValue,
      ])
      .mockImplementationOnce((initialValue: unknown) => [
        invokeInitializer(initialValue),
        setPending,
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
    // Stubbed rather than assigned: `typeof window.setTimeout` widens when Node
    // globals are present, so a direct assignment needs a cast that is redundant
    // without them. `vi.stubGlobal` takes `unknown` and typechecks either way.
    vi.stubGlobal('setTimeout', setTimeoutMock);
    vi.stubGlobal('clearTimeout', clearTimeoutMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('publishes the completed generator value and clears pending state', () => {
    const generator = {
      next: vi.fn(() => ({
        done: true as const,
        value: 'done',
      })),
      [Symbol.iterator]() {
        return this;
      },
    } as unknown as Generator<unknown, string, void>;
    const createGenerator = vi.fn(() => generator);

    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: false,
      result: {
        done: true,
        value: 'done',
      },
    });

    const result = useProgressiveGeneratorValue(
      createGenerator,
      ['seed'],
      8,
      () => 'initial'
    );

    expect(result.value).toBe('initial');
    expect(result.isPending).toBe(true);
    expect(timeoutCallback).toBeTypeOf('function');

    timeoutCallback?.();

    expect(createGenerator).toHaveBeenCalledTimes(1);
    expect(getGeneratorDeadlineMock).toHaveBeenCalledWith(8);
    expect(stepGeneratorUntilDeadlineMock).toHaveBeenCalledWith(generator, {
      deadlineMs: 75,
      maxSteps: 8,
      shouldYieldToInput: shouldYieldToInputMock,
    });
    expect(setValue).toHaveBeenCalledWith('done');
    expect(setPending).toHaveBeenLastCalledWith(false);
    expect(latestValue).toBe('done');
    expect(latestPending).toBe(false);
  });

  it('schedules another step when the generator still has work left', () => {
    const createGenerator = vi.fn(() =>
      (function* () {
        yield 'tick';
        return 'done';
      })()
    );

    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: false,
      result: {
        done: false,
        value: 'tick',
      },
    });

    useProgressiveGeneratorValue(createGenerator, ['seed'], 8, () => 'initial');
    const firstTimeoutCallback = timeoutCallback;

    firstTimeoutCallback?.();

    expect(setTimeoutMock).toHaveBeenCalledTimes(2);
    expect(setValue).not.toHaveBeenCalled();
    expect(setPending).toHaveBeenCalledWith(true);
  });

  it('clears the scheduled timeout during cleanup', () => {
    const createGenerator = vi.fn(
      () =>
        ({
          next: vi.fn(() => ({
            done: true as const,
            value: 'done',
          })),
          [Symbol.iterator]() {
            return this;
          },
        }) as unknown as Generator<unknown, string, void>
    );

    useProgressiveGeneratorValue(createGenerator, ['seed'], 8, () => 'initial');
    cleanup?.();

    expect(clearTimeoutMock).toHaveBeenCalledWith(17);
  });
  it('retries later when a step produces no result', () => {
    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: false,
      result: undefined,
    });

    useProgressiveGeneratorValue(
      vi.fn(() =>
        (function* () {
          yield 'tick';
          return 'done';
        })()
      ),
      ['seed'],
      8,
      () => 'initial'
    );

    (setTimeoutMock as ReturnType<typeof vi.fn>).mockClear();
    timeoutCallback?.();

    expect(setTimeoutMock).toHaveBeenLastCalledWith(expect.any(Function), 16);
    expect(setValue).not.toHaveBeenCalled();
  });

  it('reschedules immediately after yielding to input', () => {
    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: true,
      result: { done: false, value: 'tick' },
    });

    useProgressiveGeneratorValue(
      vi.fn(() =>
        (function* () {
          yield 'tick';
          return 'done';
        })()
      ),
      ['seed'],
      8,
      () => 'initial'
    );

    (setTimeoutMock as ReturnType<typeof vi.fn>).mockClear();
    timeoutCallback?.();

    expect(setTimeoutMock).toHaveBeenLastCalledWith(expect.any(Function), 0);
  });

  it('stops stepping once the effect has been cleaned up', () => {
    stepGeneratorUntilDeadlineMock.mockReturnValue({
      didYieldToInput: false,
      result: { done: true, value: 'done' },
    });

    useProgressiveGeneratorValue(
      vi.fn(() =>
        (function* () {
          yield 'tick';
          return 'done';
        })()
      ),
      ['seed'],
      8,
      () => 'initial'
    );

    const pendingTimeout = timeoutCallback;
    cleanup?.();
    pendingTimeout?.();

    expect(setValue).not.toHaveBeenCalled();
    expect(stepGeneratorUntilDeadlineMock).not.toHaveBeenCalled();
  });
});
