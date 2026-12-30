import { defineConfig } from 'vitest/config';

const UNIT_INCLUDE = [
  'src/**/*.test.ts',
  'src/**/*.test.tsx',
  'scripts/**/*.test.mjs',
];

/**
 * A module mock is what stops a test file from sharing a module registry.
 *
 * `isolate: false` reuses one registry per worker, so `vi.mock(specifier)` in
 * file B has no effect if file A already imported `specifier` unmocked in the
 * same worker - and which file lands first is a property of the shard, not of
 * either test. Two shapes of that were measured on this suite (#437):
 * `vi.mock('react')` in seven hook tests raised `Invalid hook call` in files
 * that mock nothing, and `use-analysis-chart-surface.test.ts`, which mocks only
 * a local module, raised the same error inside its own assertion. Excluding the
 * seven left the second alive, so the boundary is not `react`; it is `vi.mock`.
 *
 * This list would rather be read than written down, and cannot be: `node:fs`
 * has no types in this program - importing it puts nine
 * `no-unsafe-*` errors in `lint`, because the config is typechecked and
 * `@types/node` is deliberately not in it. So it is written down here and
 * `check:test-isolation` reads the tree and fails on any difference, which is
 * the same guarantee in the place that can afford it.
 *
 * The direction that fails is removal: a file that starts mocking and is not
 * added here silently stops being isolated, and it surfaces as an
 * `Invalid hook call` in a *different* file, in some shards and not others.
 */
const MOCKING_UNIT_TESTS = [
  'src/analysis/use-analysis-chart-surface-specs.test.ts',
  'src/analysis/use-analysis-chart-surface.test.ts',
  'src/analysis/use-analysis-workbench-route-state.test.ts',
  'src/analysis/use-analysis-workbench-surface.test.ts',
  'src/analysis/use-batched-analysis-config.test.tsx',
  'src/analysis/use-batched-analysis.test.ts',
  'src/graphics/chart-renderer-factories.test.ts',
  'src/graphics/chart-spec-factories.test.ts',
  'src/graphics/compress-bar-series.test.ts',
  'src/graphics/mounted-stage-renderer.test.ts',
  'src/graphics/normalize-chart-input.test.ts',
  'src/graphics/sample-scatter-points.test.ts',
  'src/graphics/use-canvas-render.test.ts',
  'src/graphics/use-mounted-stage-controller.test.ts',
  'src/graphics/use-pannable-animated-offset.test.ts',
  'src/graphics/use-selected-canvas-renderer.test.ts',
  'src/graphics/use-stage-controller-effect.test.ts',
  'src/hooks/use-progressive-generator-value.test.ts',
];

const STORY_INCLUDE = ['stories/**/*.test.ts', 'stories/**/*.test.tsx'];

export default defineConfig({
  define: {
    'process.env.NODE_ENV': '"development"',
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    // A control test should assert against a rendered result, not wait on one.
    // Anything past the target is reported as slow; anything past the timeout
    // is a hang or a real sleep that belongs in the story interaction suite.
    //
    // 50ms is the target and it is a long way off: 325 of 4,677 unit tests are
    // over it today, 183 over 100ms. That count is the point of the threshold
    // rather than an argument against it - it reports, it does not fail, and a
    // suite that cannot see its own budget cannot be brought to it.
    slowTestThreshold: 50,
    // The timeout is set against the busiest runner it has been measured on,
    // not against a resting suite. The method below is unchanged; only the
    // observed ceiling moved.
    //
    // At rest the unit suite looks like it has room: the slowest test outside
    // `scripts/` runs 432ms, 500ms passes, 300ms fails 3, so 1000ms reads as
    // 2x the boundary. It is not. That measurement was taken on an idle
    // machine, and this cap is enforced on a runner carrying five concurrent
    // jobs. The same suite there tops out at 874ms, and
    // `react-router-configured-kognabo-grouped-lab-app-shell` - 172ms alone,
    // 432ms in a quiet full run - crossed 1000ms and failed the build. Under
    // local contention it measures 1100ms.
    //
    // So the tail is ~2.5x its resting height whenever the box is busy, and a
    // cap has to be set against the busy number or it fails a green suite on
    // load rather than on a hang. 2000ms was a shade under 2x the 1100ms
    // ceiling observed then.
    //
    // 2026-09-03: the busy number moved again, and 2000ms started failing green
    // suites. Sharded runs on run 4893 (#382) put seven ordinary render files
    // over it in one shard - 2991ms, 3195ms, 3305ms, 3411ms, 3552ms, 3645ms,
    // 3897ms - including that same `react-router-configured-...-app-shell`,
    // which reported `Test timed out in 2000ms` at 2991ms. All seven run in
    // 2.57s together on an idle box, so this is contention, not a regression:
    // the observed ceiling is 3897ms, ~3.5x its resting height.
    //
    // 7500ms is a shade under 2x that, by the same rule that produced 2000ms.
    // It still catches a hang. A suite that genuinely needs more says so at its
    // own `describe` - `check-timed-effect-identity` holds 30s for type
    // checking, and #381 asks 15s for the spawn suites in
    // `write-build-manifest` (#380) - which keeps the global cap answerable to
    // ordinary tests.
    // `slowTestThreshold` above is where a budget gets tightened, because it
    // reports rather than fails.
    testTimeout: 7500,
    // Three projects, and the only difference that matters is `isolate`.
    //
    // A fresh environment per test file is 56% of a shard's work: shard 2/5
    // reports `environment 324.74s` of 579.9s summed across its workers. Sharing
    // it is worth more than any split of the same work - four shards run
    // concurrently on one box measured 109.1 / 110.6 / 111.1 / 123.9s with
    // isolation on and 63.1 / 61.1 / 55.3 / 108.6s with it off, all green. That
    // is the difference between a worst shard 3.9s *over* the 120s step cap and
    // one 11.4s under it (#437).
    //
    // Two levers were measured against this one and are not here: `--maxWorkers=2`
    // made the same four shards 149.2-179.1s, because the box is not
    // oversubscribed, and `happy-dom` bought 14% but failed 10 tests across 6
    // files - `dir="rtl"` key handling, `applies className and style`, and
    // `devicemotion` - which is fidelity this repo's tests exist to hold.
    //
    // The projects are named because `--project` is how the scripts select
    // them; sharding spans all three, and `coverage` merges whatever blobs it is
    // given.
    projects: [
      {
        extends: true,
        test: {
          name: 'units',
          include: UNIT_INCLUDE,
          exclude: MOCKING_UNIT_TESTS,
          isolate: false,
        },
      },
      {
        extends: true,
        test: {
          name: 'units-mocking',
          include: MOCKING_UNIT_TESTS,
          isolate: true,
        },
      },
      {
        extends: true,
        test: {
          name: 'stories',
          include: STORY_INCLUDE,
          isolate: true,
        },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: './coverage',
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      excludeAfterRemap: true,
      exclude: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'src/index.ts'],
      thresholds: {
        lines: 95,
        functions: 95,
        branches: 95,
        statements: 95,
      },
    },
  },
});
