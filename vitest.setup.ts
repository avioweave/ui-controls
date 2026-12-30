import { afterEach, beforeEach, expect } from 'vitest';
import { restoreStubbedProperties } from './testing/stub-property.ts';

// `setupFiles` runs for every test file, including the 140 that declare
// `@vitest-environment node` - the `scripts/` gate suites and the pure-logic
// suites under `src/`. Those files have no DOM, use no jest-dom or axe
// matcher, and render nothing, but they still paid for React, Testing Library,
// jest-dom and vitest-axe to be imported and evaluated before their first test.
//
// Loading the DOM half only when there is a DOM to use it on removes that
// work. Measured over three alternating pairs of `--shard=1/4`, medians:
// `setup` 23.61s -> 16.07s, user CPU 108.5s -> 103.1s, wall 25.09s -> 24.27s.
// The wall figure is inside the run-to-run spread on an idle box and is not
// the claim; the removed work is. `Run unit shard` cleared its 120s cap by
// 2.8s at its worst over 66 executions (#368), and it is under contention that
// CPU a shard does not spend becomes wall it does not wait for.
//
// `typeof document` is the environment test: jsdom defines it, node does not.
let cleanup: (() => void) | undefined;

if (typeof document !== 'undefined') {
  await import('@testing-library/jest-dom/vitest');
  await import('vitest-axe/extend-expect');
  // `configure` comes from the same import as `cleanup` on purpose.
  // `@testing-library/dom` is not a declared dependency here - it reaches the
  // tree only as `@testing-library/react`'s transitive, so importing it
  // directly is resolvable by hoisting and by nothing the repo states.
  // `@testing-library/react` re-exports `configure`, and taking it from there
  // also guarantees the configured instance is the one the suite's
  // `findBy*`/`waitFor` read from.
  //
  // The value stays below `testTimeout` from `vitest.config.ts`, for the
  // reason documented there: the async utilities keep their own 1000ms
  // default, and a `waitFor` that cannot reach the test's own cap fails a
  // green suite under runner contention (#436). The test holds both bounds.
  const testingLibrary = await import('@testing-library/react');
  ({ cleanup } = testingLibrary);
  testingLibrary.configure({ asyncUtilTimeout: 5000 });

  // jsdom implements pointer events but not pointer capture, so any component
  // that takes the pointer on `pointerdown` throws under the story suite, which
  // has no place to install a per-suite stub. Capture is bookkeeping the tests
  // never assert on by default; suites that do assert on it stub over these.
  if (Element.prototype.setPointerCapture === undefined) {
    Element.prototype.setPointerCapture = () => undefined;
    Element.prototype.releasePointerCapture = () => undefined;
    Element.prototype.hasPointerCapture = () => false;
  }
}

// Vitest runs without global injection, so Testing Library cannot register its
// own auto-cleanup. Without this, rendered DOM leaks between tests in a file.
//
// One hook, registered once, in the order the two-import version ran them:
// Vitest runs `afterEach` in reverse registration order, so splitting this into
// a DOM hook and a stub hook would invert `cleanup` and
// `restoreStubbedProperties` rather than preserve them. Property stubs are
// hand-rolled in both environments; `cleanup` exists only where React rendered.
let documentBaseline:
  | {
      bodyChildren: Node[];
      bodyStyle: string;
    }
  | undefined;

if (typeof document !== 'undefined') {
  beforeEach(() => {
    documentBaseline = {
      bodyChildren: [...document.body.childNodes],
      bodyStyle: document.body.style.cssText,
    };
  });
}

afterEach(() => {
  cleanup?.();
  if (documentBaseline) {
    // RTL removes rendered nodes but does not blur a focused node it just
    // removed. Clear that transient focus before checking the document state;
    // a focused node that remains in body is still caught by the node check.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    // Some lower-level DOM tests intentionally keep their fixture in body
    // until their own teardown. The next test must not inherit it.
    document.body.replaceChildren(...documentBaseline.bodyChildren);
    expect(
      document.body.style.cssText,
      'test changed document.body.style'
    ).toBe(documentBaseline.bodyStyle);
  }
  restoreStubbedProperties();
});
