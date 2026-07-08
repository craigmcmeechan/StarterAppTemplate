# Phase 04 — ui-core · Substep 04.6 — Barrel `src/index.ts` + build + full vitest + registry assertion

**Status:** not started
**Depends on:** 04.5
**Scope package:** `@starter/ui-core`

## Goal

Finalise the `@starter/ui-core` package barrel at `packages/ui-core/src/index.ts` so that importing the package triggers the full registry self-registration of **every** component authored in 04.2–04.5 (the six atoms, two molecules, two organisms, two templates), re-exports all components + their props types + their `ComponentSpec`s, and runs the full Phase 04 quality gates: `pnpm --filter @starter/ui-core build` (tsup ESM + CJS + `.d.ts` with component CSS shipped), `pnpm -r typecheck`, `pnpm --filter @starter/ui-core test` (every component's `*.test.tsx` plus the registry assertion test), `pnpm lint`, and `pnpm format:check`. This substep adds no new component logic — it consolidates the barrel, removes any placeholder/sample atom left from 04.1 (already removed in 04.2, so normally a no-op), and proves the load-bearing contract of the phase: **`import '@starter/ui-core'` registers all twelve component specs into `@starter/ui-renderer`'s registry.**

## Files

- `packages/ui-core/src/index.ts` — the package barrel. Imports `./registry` (or every component folder) for the self-registration side effect, and re-exports every component, props type, and `ComponentSpec` from 04.2–04.5. Retains the self-registration-invariant leading comment. Calls `registerAll()` (or relies on the import side effects) so that a bare `import '@starter/ui-core'` populates the registry.
- `packages/ui-core/src/registry.ts` — final `registerAll()`: imports every component folder (`./atoms/Button`, `./atoms/Icon`, `./atoms/Input`, `./atoms/Label`, `./atoms/Badge`, `./atoms/Text`, `./molecules/FormField`, `./molecules/MenuItem`, `./organisms/Card`, `./organisms/Dialog`, `./templates/PageLayout`, `./templates/SplitPane`) and calls `register(spec, Component)` for each. Any placeholder/sample atom from 04.1 is removed here (its folder deleted, its import dropped) — normally already removed in 04.2, so this is a no-op. JSDoc on `registerAll`.
- `packages/ui-core/src/registry.test.ts` — extended (started in 04.1) to assert the **full** registry: after `registerAll()`, `lookup` resolves every component name (`Button`, `Icon`, `Input`, `Label`, `Badge`, `Text`, `FormField`, `MenuItem`, `Card`, `Dialog`, `PageLayout`, `SplitPane`), and `getRegistry().size` equals the number of components authored in 04.2–04.5 (12). Uses `clearRegistry()` in `beforeEach` and calls `registerAll()` inside each test.
- (No component folders change in this substep unless a deviation requires it.)

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: finalising the @starter/ui-core barrel
and proving the full self-registration contract.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-core src/index.ts: imports every component folder, registers each spec, re-exports)
- docs/ui-library.md  (self-registration: the barrel imports every component folder and calls registry.register(spec) for each)
- docs/schema-driven-ui.md  (apps `import '@starter/ui-core'` to populate the registry; registry indexes specs by name)
- docs/architecture.md  (ui-core ─► theme + ui-spec; the registry lives in ui-renderer; ui-ribbon ─► ui-core)
- docs/implementation-plan/phase-04-ui-core/06-barrel-build.md  (this substep)

Scope (do ONLY this — finalise the barrel + registerAll + the registry assertion test; no new components):
1. Replace packages/ui-core/src/registry.ts with the final registerAll():
   - Import every component folder's spec + component:
     - { buttonSpec, Button } from './atoms/Button'
     - { iconSpec, Icon } from './atoms/Icon'
     - { inputSpec, Input } from './atoms/Input'
     - { labelSpec, Label } from './atoms/Label'
     - { badgeSpec, Badge } from './atoms/Badge'
     - { textSpec, Text } from './atoms/Text'
     - { formFieldSpec, FormField } from './molecules/FormField'
     - { menuItemSpec, MenuItem } from './molecules/MenuItem'
     - { cardSpec, Card } from './organisms/Card'
     - { dialogSpec, Dialog } from './organisms/Dialog'
     - { pageLayoutSpec, PageLayout } from './templates/PageLayout'
     - { splitPaneSpec, SplitPane } from './templates/SplitPane'
   - Inside registerAll(), call `register(<spec>, <Component>)` for each of the twelve, using the
     `register(spec, component)` signature established in Phase 03.
   - Remove the placeholder/sample atom from 04.1: delete its folder (e.g. src/atoms/sample/) and drop its
     import/register call. If the sample was already removed when the atoms landed in 04.2, skip this.
   - JSDoc on registerAll restating the invariant: importing @starter/ui-core (or calling registerAll())
     populates @starter/ui-renderer's registry with every component spec.
2. Replace packages/ui-core/src/index.ts with the package barrel:
   - Trigger registration: `import './registry'` (which runs registerAll as a side effect) OR call
     `registerAll()` explicitly — choose the approach that makes `import '@starter/ui-core'` populate the
     registry as a bare side-effectful import (per docs/schema-driven-ui.md). Document the choice in a
     leading JSDoc/comment: "Importing this package populates @starter/ui-renderer's registry."
   - Re-export every component, props type, and spec from 04.2–04.5:
     - Button, ButtonProps, ButtonVariant, ButtonSize, buttonSpec
     - Icon, IconProps, IconName, IconSize, iconSpec
     - Input, InputProps, inputSpec
     - Label, LabelProps, labelSpec
     - Badge, BadgeProps, BadgeTone, badgeSpec
     - Text, TextProps, TextVariant, TextElement, TextAlign, textSpec
     - FormField, FormFieldProps, formFieldSpec
     - MenuItem, MenuItemProps, menuItemSpec
     - Card, CardProps, CardWidth, cardSpec
     - Dialog, DialogProps, dialogSpec
     - PageLayout, PageLayoutProps, pageLayoutSpec
     - SplitPane, SplitPaneProps, SplitPaneOrientation, splitPaneSpec
   - Re-export `registerAll` and the `registry`/helpers from '@starter/ui-renderer' if convenient for
     consumers (optional — do NOT re-export anything not listed above beyond registerAll; keep the barrel
     tidy, ordered by atomic level).
3. Extend packages/ui-core/src/registry.test.ts to assert the FULL registry:
   - `import { clearRegistry, getRegistry, lookup } from '@starter/ui-renderer'`.
   - `import { registerAll } from './registry'` (or `import '@starter/ui-core'` if the package's own barrel
     is the import path under test — prefer importing registerAll directly for test isolation).
   - `beforeEach(() => clearRegistry())`.
   - A test that calls `registerAll()` then asserts `lookup('Button')`, `lookup('Icon')`, `lookup('Input')`,
     `lookup('Label')`, `lookup('Badge')`, `lookup('Text')`, `lookup('FormField')`, `lookup('MenuItem')`,
     `lookup('Card')`, `lookup('Dialog')`, `lookup('PageLayout')`, `lookup('SplitPane')` all resolve.
   - A test that asserts `getRegistry().size === 12` after `registerAll()` (12 = the components authored in
     04.2–04.5; if the count differs because a component was added/removed during the phase, assert the
     actual count and log a deviation).
   - A test that after `clearRegistry()`, `getRegistry().size === 0` and `lookup('Button')` throws.
4. Run the full Phase 04 quality gates and report each result:
   - pnpm --filter @starter/ui-core build  (tsup emits dist/index.js, dist/index.cjs, dist/index.d.ts, and
     ships the component CSS to dist/)
   - pnpm -r typecheck
   - pnpm --filter @starter/ui-core test  (scoped — root pnpm vitest run has a pre-existing Vitest-4 setupFiles
     bug, PV-010; scoped verification is the Phase 01-04 convention. Every component's *.test.tsx from
     04.2–04.5 plus registry.test.ts must pass.)
   - pnpm lint
   - pnpm format:check

Conventions:
- JSDoc on registerAll; keep the barrel tidy with a leading self-registration-invariant comment.
- TypeScript strict; no `any` without justification.
- Do NOT add new component logic in this substep — only the barrel, the final registerAll, the registry
  assertion test, and the build verification.
- The barrel must NOT re-export the internal registry.ts helper if it is not part of the public surface;
  re-export `registerAll` only (plus the components/types/specs).

When done, run and report results for:
- pnpm --filter @starter/ui-core build
- pnpm -r typecheck
- pnpm --filter @starter/ui-core test
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files changed — expect src/index.ts, src/registry.ts,
src/registry.test.ts, and the deleted sample atom folder if still present), build/test results, and any
deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can
log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/ui-core build` succeeds and emits `dist/index.js` (ESM), `dist/index.cjs` (CJS), `dist/index.d.ts`; the component CSS files ship to `dist/` per the tsup config from 04.1.
- `pnpm -r typecheck` passes for `@starter/ui-core` (barrel resolves all re-exports; no type clashes).
- `pnpm --filter @starter/ui-core test` passes:
  - Every component's `*.test.tsx` from 04.2–04.5 still passes.
  - `registry.test.ts`: after `registerAll()`, all twelve component names resolve via `lookup`; `getRegistry().size === 12`; `clearRegistry()` empties the registry.
  - (Optional but recommended) a test that imports the package barrel (`import '@starter/ui-core'`) and asserts the registry is populated — proving the side-effect contract holds through the public entry, not just `registerAll()`.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Done criteria

- `src/index.ts` re-exports every component + props type + spec from 04.2–04.5 and triggers self-registration as a side effect of `import '@starter/ui-core'`; the self-registration-invariant leading comment is present.
- `src/registry.ts`'s `registerAll()` registers all twelve components via `register(spec, Component)`; no placeholder/sample atom remains.
- `registry.test.ts` proves the full registry: all twelve names resolve; `getRegistry().size === 12`; `clearRegistry()` empties.
- `tsup` build emits ESM + CJS + `.d.ts` and ships the component CSS.
- All Phase 04 tests pass and the quality gates are green.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `register(spec, component)` signature from Phase 03 may have deviated to `register(spec)` (reading `spec.component`) — adapt `registerAll()` to the actual signature and log; the barrel's side-effect contract is unchanged.
- A name clash across two component barrels (e.g. two modules export the same type name) may surface at the barrel — resolve by re-exporting one under an alias and log.
- `tsup` may not emit `.d.ts` for a barrel with mixed value/type re-exports without extra config — add `dts: { resolve: true }` or a `tsc --emitDeclarationOnly` step and log.
- The CSS bundling/copy step from 04.1 may not ship per-component CSS into `dist/` in the way consumers expect — adjust the tsup config (e.g. a `copy` glob over `src/**/*.css`) and log; the contract is that importing a component brings its CSS.
- `getRegistry().size` may not equal 12 if a component was added or removed during the phase (a deviation in 04.2–04.5) — assert the actual count and log a deviation with the reason.
- Importing the package barrel in a test for its side effect may conflict with the `registry.test.ts` `clearRegistry()` isolation (the side effect runs once at module load) — structure the test to call `registerAll()` after `clearRegistry()` inside each test, and separately assert the bare `import '@starter/ui-core'` side effect in one dedicated test; log the approach.
