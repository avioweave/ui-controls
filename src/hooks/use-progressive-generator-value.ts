import {
  startTransition,
  useEffect,
  useRef,
  useState,
  type DependencyList,
} from 'react';
import {
  getGeneratorDeadline,
  shouldYieldToInput,
  stepGeneratorUntilDeadline,
} from './progressive-generator.ts';
import { useLatestRef } from './use-latest-ref.ts';

const MAX_GENERATOR_STEPS_PER_FRAME = 8;
const NEXT_BATCH_DELAY_MS = 16;

export function useProgressiveGeneratorValue<TValue>(
  createGenerator: () => Generator<unknown, TValue, void>,
  dependencies: DependencyList,
  frameBudgetMs: number,
  createInitialValue: () => TValue
) {
  const runIdRef = useRef(0);
  const createGeneratorRef = useLatestRef(createGenerator);
  const [value, setValue] = useState<TValue>(createInitialValue);
  const [isPending, setIsPending] = useState(true);

  function setTransitionPending(nextIsPending: boolean) {
    startTransition(() => {
      setIsPending(nextIsPending);
    });
  }

  function setTransitionValue(nextValue: TValue) {
    startTransition(() => {
      setValue(nextValue);
    });
  }

  useEffect(() => {
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    const generator = createGeneratorRef.current();
    let timeoutId = 0;
    let cancelled = false;

    setTransitionPending(true);

    const scheduleStep = (delayMs: number) => {
      if (cancelled || timeoutId !== 0) {
        return;
      }

      timeoutId = window.setTimeout(() => {
        timeoutId = 0;
        runStep();
      }, delayMs);
    };

    const runStep = () => {
      timeoutId = 0;
      if (cancelled || runIdRef.current !== runId) {
        return;
      }

      const next = stepGeneratorUntilDeadline(generator, {
        deadlineMs: getGeneratorDeadline(frameBudgetMs),
        maxSteps: MAX_GENERATOR_STEPS_PER_FRAME,
        shouldYieldToInput,
      });
      const { result } = next;

      if (cancelled || runIdRef.current !== runId) {
        return;
      }

      if (!result) {
        scheduleStep(NEXT_BATCH_DELAY_MS);
        return;
      }

      if (result.done) {
        setTransitionValue(result.value);
        setTransitionPending(false);
        return;
      }

      scheduleStep(next.didYieldToInput ? 0 : NEXT_BATCH_DELAY_MS);
    };

    scheduleStep(NEXT_BATCH_DELAY_MS);

    return () => {
      cancelled = true;
      if (timeoutId !== 0) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [createGeneratorRef, frameBudgetMs, ...dependencies]);

  return {
    value,
    isPending,
  } as const;
}
