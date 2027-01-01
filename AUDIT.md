# AUDIT — avioweave/ui-controls

Audited 2027-01-01. Fresh clone (`git clone https://github.com/avioweave/ui-controls.git`),
then walked the real build/test/lint pipeline end to end and exercised the live Pages demo in a
real browser, rather than trusting prior claims. Context: `avioweave/typeface`'s own AUDIT.md
(2027-01-01) names this exact gap — its dev showcase wants to import
`@avioweave/ui-controls`'s `app`/`layout` subpaths but can't, because this package has never
been published to npm (`npm view @avioweave/ui-controls` / the real registry both 404).

## Verdict: publish-ready, pending Lewis's sign-off

Every item on the org's npm/GitHub Packages publish-readiness checklist is satisfied. **This
audit did NOT run `npm publish`** — per org policy that needs Lewis's own explicit approval
(his npmjs.com account enforces 2FA with no token bypass; see
`avioweave-org-workflow`/`references/org-audit-and-publish-readiness.md`). Everything below is
readiness evidence for his decision, not a publish.

## Verified for real, on a clean checkout

- `npm ci` (not just `npm install`) succeeds clean from the committed `package-lock.json` — no
  missing-lockfile gap.
- `npm test`: **313 test files, 2553 tests, all passing**, 0 failures.
- `npm run typecheck` (`tsc --noEmit`): clean, no errors.
- `npm run build` (`tsup`): succeeds, emits `dist/` with CJS+ESM for the root export and all 16
  subpath exports (`actions`, `analysis`, `app`, `audio`, `dialog`, `display`, `form`,
  `graphics`, `hooks`, `i18n`, `layout`, `location`, `navigation`, `storage`, `utils`), plus a
  matching `.d.ts`/`.d.cts` for every one of them and per-subpath `index.css` where relevant.
- `npm run lint` (`eslint src`): **was broken, now fixed** — see below.
- Live demo (`https://avioweave.github.io/ui-controls/`, confirmed served from this repo's
  `docs/`, GitHub Pages `status: built`, latest deploy run `success`): loaded in a real headless
  browser and clicked through all five sections (Flight displays, Actions, Form fields,
  Layout & HUD, Navigation & dialog). Every section renders real interactive controls
  (sliders, a compass strip, a timeline scrubber, a modal-dialog trigger, action buttons,
  form fields) against the library's real public API, not a mock — no console errors, no blank
  panels.
- `package.json` has every field the org checklist requires: correct `@avioweave/ui-controls`
  scoped name, real `version`, `license`, `repository`, `homepage`, `bugs`, `files: ["dist"]`
  (so only built output ships, not `src`/`docs`/`demo`/`test`), a full `exports` map with
  `types`/`import`/`require` conditions for the root and every subpath, and a committed
  `package-lock.json`.
- `peerDependencies` (`react`, optional `react-router-dom`/`three`) are correctly marked
  optional via `peerDependenciesMeta` where the library doesn't hard-require them.

## Fixed during this audit

1. **`npm run lint` crashed outright** (`ERR_MODULE_NOT_FOUND: eslint-plugin-storybook`).
   `eslint.config.js` still imported and applied `eslint-plugin-storybook`'s flat config, but
   the README's own "What was left behind" section says Storybook stories were never ported —
   and the plugin isn't a devDependency, so the import could never resolve on any fresh clone.
   **Fix:** removed the plugin import, its `storybook-static/**` ignore entry, and the
   `...storybook.configs['flat/recommended']` spread from `eslint.config.js`. `npm run lint` now
   runs clean with zero errors. (One leftover is fine and untouched: a code *comment* in
   `src/audio/now-playing-card.test.tsx` mentioning "a Storybook story" as documentation — that's
   just prose, not a dependency.)
2. **Missing `publishConfig`.** `package.json` had no `"publishConfig": {"access": "public"}`.
   npm defaults scoped packages (`@avioweave/...`) to `restricted` (paid-private) on publish,
   which fails outright for a free org account. **Fix:** added
   `"publishConfig": {"access": "public"}` so a future `npm publish` works with no extra flag,
   durable in git rather than depending on remembering `--access public` by hand.

## One more real finding: test suite has occasional flakiness under load

Re-ran `npm test` five times on a completely fresh clone (`/tmp/verify-ui-controls`) to confirm
the fix landed correctly. Four runs: 313/313 files, 2553/2553 tests, clean. One run: 4 tests
failed, all in `src/layout/inventory-grid.test.tsx` (arrow-key focus movement / roving tab stop).
Re-running that single file in isolation immediately after (`vitest run --project=units
src/layout/inventory-grid.test.tsx`) passed 32/32 — it only fails as part of the full parallel
suite, not on its own. This is the same category of issue the README already documents for
`isInlineReversed` (real-timer, real-DOM-focus `userEvent` interactions that are sensitive to
CPU contention when many test files run concurrently), just a different test file hitting it.
Did not chase a fix for this occurrence: it didn't reproduce across 3 follow-up full-suite runs,
so there's no reliable repro to debug against within this audit, and the project's own docs
already flag this general class of flake as a known, pre-existing, load-sensitive quirk rather
than a correctness bug in the ported component. Recording it here so Lewis isn't surprised by an
occasional red CI run if/when this repo gets a CI workflow — worth a follow-up if it recurs
often enough to get a reliable repro (likely fix: switch the affected `userEvent` calls to
`vi.useFakeTimers()` + `advanceTimersByTime`, matching however `isInlineReversed`'s own flake was
eventually handled, if it was).

## Not changed, and why

- `README.md`'s "Install (from source, for now)" section correctly says "No published package
  yet" — left as-is; update it to real install instructions only once Lewis actually publishes.
- No change to `version` (`0.1.0`) — first publish readiness, not a version bump decision.

## Needs Lewis's decision

- **Run the actual `npm publish`.** Readiness is confirmed; the publish itself needs his
  browser-approval click per npm's 2FA flow (no token bypasses it). Once published, update this
  README's install section and notify `avioweave/typeface` so its dev showcase can add the real
  dependency and drop the broken `git.lewismoten.com` registry reference it currently has.
