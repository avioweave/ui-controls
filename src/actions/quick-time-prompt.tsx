import { useCallback, useEffect, useRef, useState } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import { clampFinite, clampToRange } from '../internal/gauge-math.ts';
import './quick-time-prompt.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { isTextEntryTarget } from '../internal/keyboard-target.ts';

export type QuickTimePromptResult = 'success' | 'fail';

const DEFAULT_TIME_LIMIT_MS = 2000;
const DEFAULT_TICK_MS = 16;
// The prompt asks for the physical key it drew on screen, so the arrows here
// are only the presses that must not fail it - nothing to mirror (#336).
const IGNORED_FAIL_KEYS = new Set([
  'Alt',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'CapsLock',
  'Control',
  'End',
  'Home',
  'Insert',
  'Meta',
  'NumLock',
  'PageDown',
  'PageUp',
  'Pause',
  'ScrollLock',
  'Shift',
  'Tab',
]);

export function QuickTimePrompt(props: {
  /** The key the player must press, compared case-insensitively against `event.key`. */
  promptKey: string;
  /** Time window in milliseconds before the prompt expires. */
  timeLimitMs?: number;
  /** Fires when the player presses the correct key in time. */
  onSuccess?: () => void;
  /** Fires when the time expires or the player presses the wrong key. */
  onFail?: () => void;
  /** Whether pressing any wrong key immediately fails. Default false — only timeout fails. */
  failOnWrongKey?: boolean;
  /**
   * Starts the countdown automatically on mount. Default true.
   * Once a prompt resolves (success or fail) that outcome is terminal —
   * toggling `active` will not restart it. Remount the component (e.g. by
   * changing its `key` prop) to reuse it for another attempt.
   */
  active?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  /** Interval between progress updates. Exposed so tests can step time deterministically. */
  tickMs?: number;
}) {
  const timeLimitMs = Math.max(
    1,
    clampFinite(
      props.timeLimitMs ?? DEFAULT_TIME_LIMIT_MS,
      DEFAULT_TIME_LIMIT_MS
    )
  );
  const tickMs = Math.max(
    1,
    clampFinite(props.tickMs ?? DEFAULT_TICK_MS, DEFAULT_TICK_MS)
  );
  const active = props.active ?? true;
  const failOnWrongKey = props.failOnWrongKey ?? false;

  const [elapsedMs, setElapsedMs] = useState(0);
  const [result, setResult] = useState<QuickTimePromptResult | null>(null);
  const elapsedRef = useRef(0);
  const resultRef = useRef<QuickTimePromptResult | null>(null);

  const onSuccessRef = useRef(props.onSuccess);
  const onFailRef = useRef(props.onFail);
  onSuccessRef.current = props.onSuccess;
  onFailRef.current = props.onFail;

  const resolve = useCallback((outcome: QuickTimePromptResult) => {
    if (resultRef.current !== null) return;
    resultRef.current = outcome;
    setResult(outcome);
    if (outcome === 'success') {
      onSuccessRef.current?.();
    } else {
      onFailRef.current?.();
    }
  }, []);

  useEffect(() => {
    if (!active || props.disabled === true || result !== null) return;

    elapsedRef.current = 0;

    // The time limit is a promise about seconds, so it has to be measured in
    // them. Counting ticks would quietly lengthen the prompt on exactly the
    // busy page where the player is least able to react.
    const startedAt = performance.now();

    const timer = setInterval(() => {
      elapsedRef.current = performance.now() - startedAt;

      if (elapsedRef.current >= timeLimitMs) {
        clearInterval(timer);
        resolve('fail');
        return;
      }

      setElapsedMs(elapsedRef.current);
    }, tickMs);

    return () => clearInterval(timer);
  }, [active, props.disabled, result, tickMs, timeLimitMs, resolve]);

  useEffect(() => {
    if (!active || props.disabled === true || result !== null) return;

    const promptKey = props.promptKey;

    const onKeyDown = (event: KeyboardEvent) => {
      // Ctrl+R is a reload, not a wrong answer - failing the prompt on it
      // would punish the player for a press the page never sees the end of.
      if (hasCommandModifier(event)) return;
      // `failOnWrongKey` would fail the prompt on every letter the player types
      // into a field elsewhere on the page.
      if (isTextEntryTarget(event)) return;
      if (event.repeat) return;
      if (event.key.toLowerCase() === promptKey.toLowerCase()) {
        resolve('success');
      } else if (failOnWrongKey && !IGNORED_FAIL_KEYS.has(event.key)) {
        resolve('fail');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    active,
    props.disabled,
    props.promptKey,
    result,
    failOnWrongKey,
    resolve,
  ]);

  // Blur while active = fail, same reasoning as HoldProgress.
  useEffect(() => {
    if (!active || props.disabled === true || result !== null) return;

    const onBlur = () => resolve('fail');
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [active, props.disabled, result, resolve]);

  const remaining =
    result !== null
      ? result === 'success'
        ? 100
        : 0
      : clampToRange(100 - (elapsedMs / timeLimitMs) * 100, 0, 100);

  const label = props.ariaLabel ?? `Press ${props.promptKey.toUpperCase()}`;

  return (
    <div
      className={joinClassNames(
        'kglab-quick-time-prompt',
        active && result === null
          ? 'kglab-quick-time-prompt--active'
          : undefined,
        result === 'success' ? 'kglab-quick-time-prompt--success' : undefined,
        result === 'fail' ? 'kglab-quick-time-prompt--fail' : undefined,
        remaining < 30 && result === null
          ? 'kglab-quick-time-prompt--warning'
          : undefined,
        props.className
      )}
      data-testid="kglab-quick-time-prompt"
    >
      <button
        type="button"
        className="kglab-quick-time-prompt-target"
        disabled={props.disabled}
        aria-label={label}
        onClick={() => {
          if (result === null && active && props.disabled !== true) {
            resolve('success');
          }
        }}
      >
        <span className="kglab-quick-time-prompt-label">
          <span className="kglab-quick-time-prompt-key">
            {props.promptKey.toUpperCase()}
          </span>
        </span>
        <span
          className="kglab-quick-time-prompt-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(remaining)}
          aria-label={`${label} time remaining`}
        >
          <span
            className="kglab-quick-time-prompt-fill"
            style={{ width: `${remaining}%` }}
          />
        </span>
      </button>
    </div>
  );
}
