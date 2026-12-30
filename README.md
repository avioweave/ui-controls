# AvioWeave UI Controls

> **Working codename — not yet confirmed by Lewis.** Ported as-is from `@kognabo/lab-controls`
> (git.lewismoten.com, kognabo org); the AvioWeave name/scope hasn't been reviewed by Lewis yet.
> Chosen to read clearly as distinct from [avioweave/controls](https://github.com/avioweave/controls)
> (that repo configures *physical* USB flight hardware, gamepads and the keyboard — this one is
> browser-rendered UI).

React UI controls for in-browser game interfaces: action bars, radial menus, direction pads,
HUD elements (health/XP bars, minimap, inventory grid, status effects), dialogs, forms, charts,
i18n and the supporting hooks/utils underneath all of it. 230+ exports across 16 subpath domains.

Part of the [AvioWeave](https://github.com/avioweave) family.

## Origin

Ported from the Kognabo project's `@kognabo/lab-controls` (MIT, v1.6.0 at time of port), which
Kognabo built as the shared UI layer for its own dev/testing labs *and* for in-game surfaces in
its demo games (bworlds, and lab-controls' own "grid-quest" showcase game). This is distinct from
AvioWeave's own hardware-facing `controls` repo (WebHID/Gamepad API for yokes, pedals, panels):
this library is about what gets *drawn on screen* for a player — action buttons, HUD bars, a
touch-friendly direction pad, a radial menu — not about reading a physical device.

### What was left behind

The 188 custom lint/a11y/design-token CI check scripts (`check:focus-visible`,
`check:reduced-motion`, `check:roving-tab-stop`, etc.) were Kognabo-specific CI gates layered on
top of the library, not part of the library itself — they weren't ported. Storybook stories
(including the 5,200-line `grid-quest` demo game built to showcase the whole library) weren't
ported either, since they lean on devDependencies from Kognabo's private registry. The core
`src/` — the actual components, hooks and utilities — came across whole.

### A build-environment note worth keeping

Vitest's `test` script runs with `NODE_OPTIONS=--localstorage-file=...` because Node 22+'s
*experimental* global `localStorage` shadows jsdom's and breaks every test that touches
`localStorage` otherwise (`TypeError: Cannot read properties of undefined (reading 'clear')`).
Not a defect in the ported code — purely a very-recent-Node-version quirk. `npm run build` and
`npm run typecheck` are both clean; `npm test` passes all 2553 tests with that flag set (one test,
`isInlineReversed`, is itself order-dependent in the original and occasionally flakes when run as
part of the full suite rather than its own file — also pre-existing, not introduced by the port).

## What's here

| Subpath | What |
| --- | --- |
| `./actions` | Action buttons, button groups, cooldown button, file upload, JSON source editor |
| `./analysis` | Analysis workbench, chart frames, metric surfaces, run-status displays |
| `./app` | App shell composition, error boundaries, React Router integration |
| `./audio` | Audio settings, transport bar, now-playing card, shared game-audio state |
| `./dialog` | Modal dialog, keyed modals, static dialog host/factories |
| `./display` | small display primitives |
| `./form` | Form fields (text, number, select, slider, search, textarea, checkbox, toggle), seed/coordinate field groups |
| `./graphics` | Canvas drawing, chart renderers (bar, scatter), frame loops, stage renderers |
| `./hooks` | Domain-agnostic hooks: debounce, visibility, responsive layout, progressive generators, intervals, device motion/orientation |
| `./i18n` | Locale resolution, language picker, translation helpers, numbering systems |
| `./layout` | **The big one (93 exports):** panels, shells, toolbars, theme — and the actual game controls: action bar, health/XP bars, inventory grid, minimap, radial menu, cooldown button, direction pad, horizontal swipe control, key badge (keybind display), chat log, context menu, notifications |
| `./location` | Geolocation hook |
| `./navigation` | Navigation helpers |
| `./storage` | Local-storage primitives and stored-state hooks |
| `./utils` | Formatting (coordinates, distance, duration, file size, numbers), environment detection |

## Vision

AvioWeave Sim's in-browser UI today is custom-built per feature. This library is a candidate for
a shared, consistent HUD/control layer: the `direction-pad` and `horizontal-swipe-control`
components are touch-friendly vehicle-steering widgets that could sit alongside keyboard input in
Sim; `minimap`, `health-bar`/status widgets could serve a future passenger/cargo HUD; `key-badge`
is a ready-made keybind-presentation widget useful anywhere AvioWeave shows "press X to do Y"
(Ground School, Sim's own onboarding). The `theme` provider (CSS custom properties, dark/light/
system) is a reasonable fit once `avioweave/brand-kit` has stable design tokens to hand it.

Open questions:
- No AvioWeave repo consumes this yet — first real use should drive what (if anything) needs
  adjusting, rather than guessing upfront.
- Whether to trim unused domains (e.g. `i18n`, `analysis`) if Sim never needs them, or keep the
  whole library intact for future repos (Ground School, Cockpit Designer) that might.
- Needs Lewis's review before the "ui-controls" name and working-codename status are dropped.

## Install (from source, for now)

No published package yet.

```sh
git clone https://github.com/avioweave/ui-controls.git
cd ui-controls
npm install
npm test
npm run build
```

## License

MIT
