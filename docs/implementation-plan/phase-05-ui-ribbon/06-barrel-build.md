# Phase 05 — ui-ribbon · Substep 05.6 — Barrel `index.ts` + `registerAll` + build + full quality gates

**Status:** not started
**Depends on:** 05.5
**Scope package:** `@starter/ui-ribbon`

## Goal

Wire the package barrel at `packages/ui-ribbon/src/index.ts` to export the full public surface (the ribbon atoms/molecules/organism, their `ComponentSpec`s, and the `RibbonSpec` data model from 05.2) and to **self-register** every component spec into `@starter/ui-renderer`'s registry on import — mirroring the `ui-core` pattern from Phase 04. The barrel exposes a `registerAll` side-effect entry that an app can import to populate the registry (importing `@starter/ui-ribbon` itself triggers registration). Then run the full Phase 05 quality gates: `pnpm --filter @starter/ui-ribbon build` (tsup ESM + CJS + `.d.ts` + CSS), `pnpm -r typecheck`, `pnpm vitest run` for `@starter/ui-ribbon`, `pnpm lint`, and `pnpm format:check`. This substep adds no new component logic — it consolidates exports, proves the build, and asserts that importing the package registers the `Ribbon` spec (and the atom/molecule specs) into the registry, so a downstream app can render a ribbon from a `PageSpec`/`RibbonSpec` via `<SchemaUI>`.

## Files

- `packages/ui-ribbon/src/index.ts` — barrel. Imports every component folder (`./atoms/ribbon-button`, `./atoms/ribbon-icon`, `./molecules/ribbon-group`, `./molecules/ribbon-tab`, `./organisms/ribbon`) and calls `registry.register(spec)` for each spec (`ribbonButtonSpec`, `ribbonIconSpec`, `ribbonGroupSpec`, `ribbonTabSpec`, `ribbonSpec`). Re-exports the components, props types, specs, the `RibbonSpec` data model (schemas + inferred types from `./data-model`), `RibbonContext`/`useRibbonContext`, and `registry` (re-exported from `@starter/ui-renderer`). Exposes a `registerAll` function (or documents that importing the package registers everything) and retains the leading invariant comment from 05.1.
- `packages/ui-ribbon/src/register.ts` (optional, if a `registerAll` helper is preferred over inline side-effects) — a small module that imports every spec and calls `registry.register(spec)`, exported as `registerAll` from the barrel. If the barrel can do this directly without a separate file, skip this file.
- (No other files change in this substep unless a deviation requires it.)

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-ribbon src/index.ts barrel; deps react, @starter/{ui-core,theme,ui-spec,ui-renderer})
- docs/ui-library.md  (self-registration barrel pattern: index.ts imports every component folder and calls registry.register(spec) for each, then re-exports)
- docs/schema-driven-ui.md  (registry populated by ui-core/ui-ribbon importing it; apps import '@starter/ui-ribbon' once to populate the registry; registry.register validates the spec and indexes by name; duplicate names fail loudly in dev)
- docs/architecture.md  (ui-ribbon self-registers into ui-renderer)
- docs/implementation-plan/phase-05-ui-ribbon/06-barrel-build.md  (this substep)
- docs/implementation-plan/phase-03-ui-renderer/02-registry.md  (registry.register/lookup/clearRegistry/getRegistry surface — reference only)

Scope (do ONLY this):
1. Replace the placeholder in packages/ui-ribbon/src/index.ts with the full barrel:
   - import { registry } from '@starter/ui-renderer';
   - import { ribbonButtonSpec } from './atoms/ribbon-button';
   - import { ribbonIconSpec } from './atoms/ribbon-icon';
   - import { ribbonGroupSpec } from './molecules/ribbon-group';
   - import { ribbonTabSpec } from './molecules/ribbon-tab';
   - import { ribbonSpec } from './organisms/ribbon';
   - Call registry.register(ribbonButtonSpec); registry.register(ribbonIconSpec);
     registry.register(ribbonGroupSpec); registry.register(ribbonTabSpec); registry.register(ribbonSpec);
   - Re-export the public surface: RibbonButton, RibbonIcon, RibbonGroup, RibbonTab, Ribbon (components);
     their props types; their specs; the RibbonSpec data model (ribbonSpecSchema, ribbonTabSchema,
     ribbonGroupSchema, ribbonControlSchema + RibbonSpec/RibbonTab/RibbonGroup/RibbonControl types) from
     './data-model'; RibbonContext, useRibbonContext from './organisms/ribbon'; and { registry } re-exported
     from '@starter/ui-renderer'.
   - Expose a registerAll() helper (e.g. `export function registerAll() { registry.register(...); }` or
     document that importing '@starter/ui-ribbon' registers everything — pick the cleaner pattern that
     matches the ui-core Phase 04 barrel). If a separate register.ts is cleaner, create it.
   - Keep the leading invariant comment from 05.1 (reuses @starter/ui-core atoms; self-registers its
     specs into @starter/ui-renderer on import).
2. Run the full Phase 05 quality gates and report each result:
   - pnpm --filter @starter/ui-ribbon build  (tsup emits dist/index.js, dist/index.cjs, dist/index.d.ts + CSS)
   - pnpm -r typecheck
   - pnpm vitest run  (for @starter/ui-ribbon — all tests from 05.2–05.5 must still pass)
   - pnpm lint
   - pnpm format:check
3. Add (or extend) a small test at packages/ui-ribbon/src/index.test.ts that:
   - imports '@starter/ui-ribbon' (the package barrel) into a fresh registry (use clearRegistry from
     @starter/ui-renderer before the test), then asserts registry.lookup('Ribbon') returns the Ribbon spec
     (name === 'Ribbon', level === 'organism', package === '@starter/ui-ribbon', props === ribbonSpecSchema);
     and registry.lookup('RibbonButton')/('RibbonIcon')/('RibbonGroup')/('RibbonTab') return their specs.
   - Note: registration happens at module-eval time on import; structure the test so the barrel is imported
     after clearRegistry, and assert all five specs are registered.

Conventions:
- JSDoc on the barrel is not required, but keep the file tidy, ordered by atomic level, and retain the
  invariant leading comment.
- Use explicit named re-exports OR `export * from './<folder>'` — whichever the ESLint flat config permits.
  Do NOT re-export anything not listed above.
- TypeScript strict; no `any` without justification.
- Do NOT add new component logic in this substep — only the barrel, the registerAll side-effect, the
  registration test, and the build verification.

When done, run and report results for:
- pnpm --filter @starter/ui-ribbon build
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-ribbon)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files changed — expect src/index.ts, the new index.test.ts,
and optionally register.ts), build/test results, and any deviation from the plan with a one-line reason.
If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/ui-ribbon build` succeeds and emits `dist/index.js` (ESM), `dist/index.cjs` (CJS), `dist/index.d.ts`, and the bundled CSS.
- `pnpm -r typecheck` passes for `@starter/ui-ribbon` (barrel resolves all re-exports; `registry.register` calls typecheck against the `ComponentSpec` shape).
- `pnpm vitest run` for `@starter/ui-ribbon` — all tests from 05.2, 05.3, 05.4, and 05.5 still pass, **and** the new `index.test.ts` passes:
  - After importing `@starter/ui-ribbon` into a cleared registry, `registry.lookup('Ribbon')` returns a spec with `name === 'Ribbon'`, `level === 'organism'`, `package === '@starter/ui-ribbon'`, and `props === ribbonSpecSchema`.
  - `registry.lookup('RibbonButton')`, `('RibbonIcon')`, `('RibbonGroup')`, `('RibbonTab')` all return their specs.
- `pnpm lint` passes on `packages/ui-ribbon`.
- `pnpm format:check` passes on `packages/ui-ribbon`.

## Done criteria

- `src/index.ts` re-exports the full public surface (components, props types, specs, `RibbonSpec` data model, `RibbonContext`/`useRibbonContext`, `registry`) and self-registers all five specs on import.
- A `registerAll` side-effect (or documented import-side-effect) is exposed; the invariant leading comment is retained.
- `index.test.ts` proves importing the package registers the `Ribbon` spec (and the atom/molecule specs) into `@starter/ui-renderer`'s registry.
- `tsup` build emits ESM + CJS + `.d.ts` + bundled CSS for the barrel.
- All Phase 05 tests pass and the quality gates are green.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The ESLint flat config may flag `export *` — switch to explicit named re-exports and log.
- Module-eval-time registration can make the `index.test.ts` tricky to write (import side-effects run once per module instance; `clearRegistry` then re-import may need `vi.resetModules()`) — use Vitest's module-reset utilities and log the chosen approach.
- The `ui-core` Phase 04 barrel may have established a different self-registration pattern (inline in `index.ts` vs. a separate `register.ts` vs. a `registerAll` function) — match the Phase 04 convention for consistency; if Phase 04 deviated, align to whatever it actually shipped and log.
- A consumer-facing type clash (two modules exporting the same name, e.g. `RibbonSpec` the schema vs. `ribbonSpec` the spec) may surface at the barrel — resolve by aliasing one on re-export and log.
- `tsup` CSS bundling may need a final adjustment if component `*.css` imports don't reach the dist in the expected form — adapt the tsup config and log.
- Duplicate-spec registration across packages (e.g. `ui-core` also registering a `Button`-named spec) is expected to fail loudly in dev per `schema-driven-ui.md`; if `ui-ribbon`'s names (`RibbonButton`, etc.) collide with anything in `ui-core`, rename and log.
