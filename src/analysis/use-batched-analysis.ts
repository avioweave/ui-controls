import { startTransition, useEffect, useRef, useState } from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';
import {
  getGeneratorDeadline,
  shouldYieldToInput,
  stepGeneratorUntilDeadline,
} from '../hooks/progressive-generator.ts';

type ProgressState = {
  processed: number;
  total: number;
};

type TimedRunState = {
  status: 'running' | 'complete';
  elapsedMs: number;
  etaMs: number | null;
};

type ProgressPoint = {
  time: number;
  processed: number;
};

const ETA_WINDOW_MS = 10_000;
const PUBLISH_INTERVAL_MS = 750;
const MAX_GENERATOR_STEPS_PER_FRAME = 1;
const DEFERRED_STEP_DELAY_MS = 16;

export function useBatchedAnalysisState<
  TConfig,
  TGeneratedState extends ProgressState,
  TState extends ProgressState & TimedRunState,
>(
  config: TConfig,
  createInitialState: (config: TConfig) => TState,
  createGenerator: (
    config: TConfig
  ) => Generator<TGeneratedState, TGeneratedState, void>,
  frameBudgetMs: number,
  isEnabled: boolean,
  toTimedState: (
    nextState: TGeneratedState,
    status: TState['status'],
    elapsedMs: number,
    etaMs: number | null
  ) => TState
) {
  const runIdRef = useRef(0);
  const stableConfig = useShallowStableConfig(config);

  // These three are behaviour, not input: the run wants whichever version the
  // caller has right now, never a restart because the arrow was rewritten. A
  // caller who passes them inline - the ordinary way to pass them - would
  // otherwise restart the analysis on every render, and since the run publishes
  // through `setState`, restarting on every render is a loop that never lands.
  const createInitialStateRef = useLatestRef(createInitialState);
  const createGeneratorRef = useLatestRef(createGenerator);
  const toTimedStateRef = useLatestRef(toTimedState);

  const [state, setState] = useState<TState>(() =>
    createInitialState(stableConfig)
  );

  function setTransitionState(nextState: TState) {
    startTransition(() => {
      setState(nextState);
    });
  }

  useEffect(() => {
    if (!isEnabled) {
      const runId = runIdRef.current + 1;
      runIdRef.current = runId;
      setTransitionState(createInitialStateRef.current(stableConfig));
      return;
    }

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;

    const initialState = createInitialStateRef.current(stableConfig);
    setTransitionState(initialState);

    const generator = createGeneratorRef.current(stableConfig);
    const progressWindow: ProgressPoint[] = [];
    const startedAt = performance.now();
    let animationFrameId = 0;
    let timeoutId = 0;
    let lastPublishedAt = startedAt;
    let isCancelled = false;

    const publish = (nextState: TGeneratedState, status: TState['status']) => {
      const now = performance.now();
      progressWindow.push({ time: now, processed: nextState.processed });
      while (
        progressWindow.length > 0 &&
        now - progressWindow[0]!.time > ETA_WINDOW_MS
      ) {
        progressWindow.shift();
      }

      setTransitionState(
        toTimedStateRef.current(
          nextState,
          status,
          now - startedAt,
          estimateEtaMs(progressWindow, nextState.total)
        )
      );
      lastPublishedAt = now;
    };

    const scheduleNextStep = (delayMs = 0) => {
      if (isCancelled || timeoutId !== 0 || animationFrameId !== 0) {
        return;
      }

      timeoutId = window.setTimeout(() => {
        timeoutId = 0;
        animationFrameId = window.requestAnimationFrame(() => {
          animationFrameId = 0;
          step();
        });
      }, delayMs);
    };

    const step = () => {
      animationFrameId = 0;
      timeoutId = 0;
      if (isCancelled || runIdRef.current !== runId) {
        return;
      }

      const next = stepGeneratorUntilDeadline(generator, {
        deadlineMs: getGeneratorDeadline(frameBudgetMs),
        maxSteps: MAX_GENERATOR_STEPS_PER_FRAME,
        shouldYieldToInput,
      });

      if (!next.result) {
        scheduleNextStep(DEFERRED_STEP_DELAY_MS);
        return;
      }

      if (next.result.done) {
        publish(next.result.value, 'complete');
        return;
      }

      if (performance.now() - lastPublishedAt >= PUBLISH_INTERVAL_MS) {
        publish(next.result.value, 'running');
      }

      if (next.didYieldToInput) {
        scheduleNextStep(DEFERRED_STEP_DELAY_MS);
        return;
      }

      scheduleNextStep(DEFERRED_STEP_DELAY_MS);
    };

    scheduleNextStep();
    return () => {
      isCancelled = true;
      if (animationFrameId !== 0) {
        window.cancelAnimationFrame(animationFrameId);
      }
      if (timeoutId !== 0) {
        window.clearTimeout(timeoutId);
      }
    };
    // `config` stays here as a real input, but we stabilise shallow-equal
    // object literals so the common `useHook({ ... })` call site does not
    // restart itself into a publish-render loop.
  }, [stableConfig, frameBudgetMs, isEnabled]);

  return state;
}

function useShallowStableConfig<TConfig>(config: TConfig) {
  const configRef = useRef(config);

  if (!areShallowEqual(configRef.current, config)) {
    configRef.current = config;
  }

  return configRef.current;
}

function areShallowEqual(left: unknown, right: unknown) {
  if (Object.is(left, right)) {
    return true;
  }

  if (!isObjectLike(left) || !isObjectLike(right)) {
    return false;
  }

  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) {
    return false;
  }

  for (const key of leftKeys) {
    if (
      !Object.prototype.hasOwnProperty.call(right, key) ||
      !Object.is(left[key], right[key])
    ) {
      return false;
    }
  }

  return true;
}

function isObjectLike(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function estimateEtaMs(progressWindow: ProgressPoint[], total: number) {
  if (progressWindow.length < 2) {
    return null;
  }

  const first = progressWindow[0]!;
  const last = progressWindow[progressWindow.length - 1]!;
  const processedDelta = last.processed - first.processed;
  const timeDelta = last.time - first.time;
  if (processedDelta <= 0 || timeDelta <= 0) {
    return null;
  }

  const remaining = Math.max(0, total - last.processed);
  if (remaining === 0) {
    return 0;
  }

  return (remaining / processedDelta) * timeDelta;
}
