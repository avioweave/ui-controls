import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getGeneratorDeadline,
  shouldYieldToInput,
  stepGeneratorUntilDeadline,
} from './progressive-generator.ts';
import { stubProperty } from '../../testing/stub-property.ts';

function* createGenerator<TYield, TReturn>(
  yieldedValues: readonly TYield[],
  returnValue: TReturn
): Generator<TYield, TReturn, void> {
  for (const value of yieldedValues) {
    yield value;
  }

  return returnValue;
}

describe('progressive-generator', () => {
  const originalWindow = globalThis.window;
  const originalNavigator = globalThis.navigator;
  const now = vi.fn<() => number>();

  beforeEach(() => {
    now.mockReset();
    now.mockReturnValue(100);

    stubProperty(globalThis, 'window', {
      performance: {
        now,
      },
    });

    stubProperty(globalThis, 'navigator', {});
  });

  afterEach(() => {
    stubProperty(globalThis, 'window', originalWindow);
    stubProperty(globalThis, 'navigator', originalNavigator);
  });

  it('computes a deadline from the current performance clock', () => {
    expect(getGeneratorDeadline(16)).toBe(116);
    expect(now).toHaveBeenCalledTimes(1);
  });

  it('uses navigator.scheduling.isInputPending when available', () => {
    stubProperty(globalThis, 'navigator', {
      scheduling: {
        isInputPending: () => true,
      },
    });

    expect(shouldYieldToInput()).toBe(true);
  });

  it('returns the latest yielded value when it stops at the max step count', () => {
    const generator = createGenerator([1, 2, 3], 'done');

    const result = stepGeneratorUntilDeadline(generator, {
      deadlineMs: 1_000,
      maxSteps: 2,
      shouldYieldToInput: () => false,
    });

    expect(result.didExhaustBudget).toBe(true);
    expect(result.didYieldToInput).toBe(false);
    expect(result.stepCount).toBe(2);
    expect(result.result).toBeDefined();
    if (!result.result) {
      throw new Error('Expected a yielded result');
    }
    expect(result.result.done).toBe(false);
    expect(result.result.value).toBe(2);
  });

  it('yields before taking the first generator step when input is already pending', () => {
    const generator = createGenerator([1, 2, 3], 'done');

    const result = stepGeneratorUntilDeadline(generator, {
      deadlineMs: 1_000,
      shouldYieldToInput: () => true,
    });

    expect(result.didExhaustBudget).toBe(false);
    expect(result.didYieldToInput).toBe(true);
    expect(result.stepCount).toBe(0);
    expect(result.result).toBeUndefined();

    const nextValue = generator.next();
    expect(nextValue.done).toBe(false);
    expect(nextValue.value).toBe(1);
  });

  it('yields to pending input before taking another generator step', () => {
    const generator = createGenerator([1, 2, 3], 'done');

    const result = stepGeneratorUntilDeadline(generator, {
      deadlineMs: 1_000,
      shouldYieldToInput: (() => {
        let callCount = 0;
        return () => {
          callCount += 1;
          return callCount > 1;
        };
      })(),
    });

    expect(result.didExhaustBudget).toBe(false);
    expect(result.didYieldToInput).toBe(true);
    expect(result.stepCount).toBe(1);
    expect(result.result).toBeDefined();
    if (!result.result) {
      throw new Error('Expected a yielded result');
    }
    expect(result.result.done).toBe(false);
    expect(result.result.value).toBe(1);
  });

  it('returns the final generator result when completion happens within budget', () => {
    const generator = createGenerator([1], 'complete');

    const result = stepGeneratorUntilDeadline(generator, {
      deadlineMs: 1_000,
      shouldYieldToInput: () => false,
    });

    expect(result.didExhaustBudget).toBe(false);
    expect(result.didYieldToInput).toBe(false);
    expect(result.stepCount).toBe(2);
    expect(result.result).toBeDefined();
    if (!result.result) {
      throw new Error('Expected a completed result');
    }
    expect(result.result.done).toBe(true);
    expect(result.result.value).toBe('complete');
  });
  it('treats a missing scheduling API as no pending input', () => {
    expect(shouldYieldToInput()).toBe(false);

    stubProperty(globalThis, 'navigator', { scheduling: {} });

    expect(shouldYieldToInput()).toBe(false);
  });

  it('falls back to the built-in input check when none is supplied', () => {
    stubProperty(globalThis, 'navigator', {
      scheduling: { isInputPending: () => true },
    });

    expect(
      stepGeneratorUntilDeadline(createGenerator(['a'], 'done'), {
        deadlineMs: 500,
      })
    ).toEqual({
      didExhaustBudget: false,
      didYieldToInput: true,
      result: undefined,
      stepCount: 0,
    });
  });

  it('returns immediately when the generator completes on its first step', () => {
    expect(
      stepGeneratorUntilDeadline(createGenerator([], 'done'), {
        deadlineMs: 500,
        shouldYieldToInput: () => false,
      })
    ).toEqual({
      didExhaustBudget: false,
      didYieldToInput: false,
      result: { done: true, value: 'done' },
      stepCount: 1,
    });
  });

  it('stops once the frame deadline has passed', () => {
    now.mockReturnValueOnce(100).mockReturnValue(1_000);

    const result = stepGeneratorUntilDeadline(
      createGenerator(['a', 'b', 'c'], 'done'),
      { deadlineMs: 500, shouldYieldToInput: () => false }
    );

    expect(result).toMatchObject({
      didExhaustBudget: true,
      didYieldToInput: false,
      stepCount: 2,
    });
    expect(result.result).toEqual({ done: false, value: 'b' });
  });
});
