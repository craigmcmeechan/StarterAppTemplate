# Phase 02 — ui-spec · Substep 02.5 — Barrel `index.ts` + build + typecheck

**Status:** not started
**Depends on:** 02.4
**Scope package:** `@starter/ui-spec`

## Goal

Wire the package barrel at `packages/ui-spec/src/index.ts` to re-export everything from `component-spec.ts`, `page-spec.ts`, `version.ts`, and `define-spec.ts`, then run the full Phase 02 quality gates: `pnpm --filter @starter/ui-spec build` (tsup ESM + CJS + `.d.ts`), `pnpm -r typecheck`, `pnpm vitest run` for `@starter/ui-spec`, `pnpm lint`, and `pnpm format:check`. This substep does not add new schema logic — it consolidates the exports and proves the package builds and is consumable as `@starter/ui-spec` from a downstream workspace.

## Files

- `packages/ui-spec/src/index.ts` — barrel re-exporting: `componentSpecSchema`, `componentLevelSchema`, `type ComponentSpec`, `type ComponentLevel` (from `./component-spec`); `pageNodeSchema`, `pageSpecSchema`, `slotsSchema`, `eventHandlerSchema`, `bindingSchema`, `type PageNode`, `type PageSpec`, `type EventHandler`, `type Binding` (from `./page-spec`); `defineComponentSpec` (from `./define-spec`); `SPEC_FORMAT_VERSION`, `semverIshSchema`, `specVersionSchema`, `resolveSpecVersion`, `type SpecVersion`, `type ResolvedSpecVersion` (from `./version`).
- (No other files change in this substep unless a deviation requires it.)

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-spec src/ layout: index.ts barrel)
- docs/schema-driven-ui.md  (the public surface @starter/ui-spec exposes to consumers)
- docs/implementation-plan/phase-02-ui-spec/05-barrel-build.md  (this substep)

Scope (do ONLY this):
1. Replace the placeholder in packages/ui-spec/src/index.ts with a barrel that re-exports the public
   surface from 02.2–02.4:
   - From './component-spec': componentSpecSchema, componentLevelSchema, type ComponentSpec,
     type ComponentLevel.
   - From './page-spec': pageNodeSchema, pageSpecSchema, slotsSchema, eventHandlerSchema,
     bindingSchema, type PageNode, type PageSpec, type EventHandler, type Binding.
   - From './define-spec': defineComponentSpec.
   - From './version': SPEC_FORMAT_VERSION, semverIshSchema, specVersionSchema, resolveSpecVersion,
     type SpecVersion, type ResolvedSpecVersion.
   Use `export * from './<module>'` for type-only and value exports, OR explicit named re-exports —
   whichever the ESLint flat config permits. Do NOT re-export anything not listed above.
2. Run the full Phase 02 quality gates and report each result:
   - pnpm --filter @starter/ui-spec build  (tsup emits dist/index.js, dist/index.cjs, dist/index.d.ts)
   - pnpm -r typecheck
   - pnpm vitest run  (for @starter/ui-spec — all tests from 02.2–02.4 must still pass)
   - pnpm lint
   - pnpm format:check

Conventions:
- JSDoc on the barrel is not required, but keep the file tidy and ordered by module.
- TypeScript strict; no `any` without justification.
- Do NOT add new schema logic in this substep — only the barrel and the build verification.

When done, run and report results for:
- pnpm --filter @starter/ui-spec build
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-spec)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files changed — expect only src/index.ts), build/test
results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so
the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/ui-spec build` succeeds and emits `dist/index.js` (ESM), `dist/index.cjs` (CJS), and `dist/index.d.ts`.
- `pnpm -r typecheck` passes for `@starter/ui-spec` (barrel resolves all re-exports).
- `pnpm vitest run` for `@starter/ui-spec` — all tests from 02.2, 02.3, and 02.4 still pass.
- `pnpm lint` passes on `packages/ui-spec`.
- `pnpm format:check` passes on `packages/ui-spec`.

## Done criteria

- `src/index.ts` re-exports the full public surface listed above and nothing else.
- `tsup` build emits ESM + CJS + `.d.ts` for the barrel.
- All Phase 02 tests pass and the quality gates are green.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The ESLint flat config may flag `export *` — switch to explicit named re-exports and log.
- A consumer-facing type clash (e.g. two modules exporting the same name) may surface at the barrel — resolve by re-exporting one under an alias and log.
- `tsup` may not emit `.d.ts` for a pure barrel without extra config — if so, add `dts: { resolve: true }` or a `tsconfig`-driven `tsc --emitDeclarationOnly` step and log.
