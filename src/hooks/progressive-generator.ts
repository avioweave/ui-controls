type SchedulingNavigator = Navigator & {
  scheduling?: {
    isInputPending?: () => boolean;
  };
};

export function getGeneratorDeadline(frameBudgetMs: number) {
  return window.performance.now() + frameBudgetMs;
}

export function shouldYieldToInput() {
  const schedulingNavigator = navigator as SchedulingNavigator;
  return schedulingNavigator.scheduling?.isInputPending?.() ?? false;
}

export function stepGeneratorUntilDeadline<TYield, TReturn>(
  generator: Generator<TYield, TReturn, void>,
  options: {
    deadlineMs: number;
    maxSteps?: number;
    shouldYieldToInput?: () => boolean;
  }
) {
  const maxSteps = options.maxSteps ?? Number.POSITIVE_INFINITY;
  const shouldYield = options.shouldYieldToInput ?? shouldYieldToInput;

  if (shouldYield()) {
    return {
      didExhaustBudget: false,
      didYieldToInput: true,
      result: undefined,
      stepCount: 0,
    } as const;
  }

  let stepCount = 1;
  let result = generator.next();
  if (result.done) {
    return {
      didExhaustBudget: false,
      didYieldToInput: false,
      result,
      stepCount,
    } as const;
  }

  while (stepCount < maxSteps) {
    if (shouldYield()) {
      return {
        didExhaustBudget: false,
        didYieldToInput: true,
        result,
        stepCount,
      } as const;
    }

    if (window.performance.now() >= options.deadlineMs) {
      return {
        didExhaustBudget: true,
        didYieldToInput: false,
        result,
        stepCount,
      } as const;
    }

    result = generator.next();
    stepCount += 1;
    if (result.done) {
      return {
        didExhaustBudget: false,
        didYieldToInput: false,
        result,
        stepCount,
      } as const;
    }
  }

  return {
    didExhaustBudget: true,
    didYieldToInput: false,
    result,
    stepCount,
  } as const;
}
