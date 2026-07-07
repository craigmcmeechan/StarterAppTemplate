# Phase 03 — ui-renderer · Substep 03.6 — Barrel `index.ts` + build + typecheck

**Status:** not started
**Depends on:** 03.5
**Scope package:** `@starter/ui-renderer`

## Goal

Wire the package barrel at `packages/ui-renderer/src/index.ts` to re-export the full public surface from `registry.ts`, `render-node.ts`, `handlers.ts`, and `SchemaUI.tsx`, then run the full Phase 03 quality gates: `pnpm --filter @starter/ui-renderer build` (tsup ESM + CJS + `.d.ts`), `pnpm -r typecheck`, `pnpm vitest run` for `@starter/ui-renderer`, `pnpm lint`, and `pnpm format:check`. This substep adds no new logic — it consolidates the exports and proves the package builds and is consumable as `@starter/ui-renderer` from a downstream workspace (an app that imports `@starter/ui-core`/`@starter/ui-ribbon` to populate the registry, then mounts `<SchemaUI>`).

## Files

- `packages/ui-renderer/src/index.ts` — barrel re-exporting: `register`, `lookup`, `validate`, `clearRegistry`, `getRegistry`, `type RegistryEntry` (from `./registry`); `renderNode` (from `./render-node`); `resolveEventHandlers`, `type HandlerContext` (from `./handlers`); `SchemaUI`, `type SchemaUIProps` (from `./SchemaUI`). Keeps the headless-invariant leading comment from 03.1.
- (No other files change in this substep unless a deviation requires it.)

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-renderer src/ layout: index.ts barrel; consumes only @starter/ui-spec)
- docs/schema-driven-ui.md  (the public surface @starter/ui-renderer exposes: registry, renderNode, <SchemaUI>)
- docs/architecture.md  (ui-renderer ─► ui-spec; headless — does not import ui-core/ui-ribbon)
- docs/implementation-plan/phase-03-ui-renderer/06-barrel-build.md  (this substep)

Scope (do ONLY this):
1. Replace the placeholder in packages/ui-renderer/src/index.ts with a barrel that re-exports the public
   surface from 03.2–03.5:
   - From './registry': register, lookup, validate, clearRegistry, getRegistry, type RegistryEntry.
   - From './render-node': renderNode.
   - From './handlers': resolveEventHandlers, type HandlerContext.
   - From './SchemaUI': SchemaUI, type SchemaUIProps.
   Use `export * from './<module>'` for type-only and value exports, OR explicit named re-exports —
   whichever the ESLint flat config permits. Do NOT re-export anything not listed above. Keep the
   headless-invariant leading comment ("This package depends only on @starter/ui-spec + React; it does
   NOT import @starter/ui-core or @starter/ui-ribbon — those self-register when an app imports them").
2. Run the full Phase 03 quality gates and report each result:
   - pnpm --filter @starter/ui-renderer build  (tsup emits dist/index.js, dist/index.cjs, dist/index.d.ts)
   - pnpm -r typecheck
   - pnpm vitest run  (for @starter/ui-renderer — all tests from 03.2–03.5 must still pass)
   - pnpm lint
   - pnpm format:check

Conventions:
- JSDoc on the barrel is not required, but keep the file tidy, ordered by module, and retain the
  headless-invariant leading comment.
- TypeScript strict; no `any` without justification.
- Do NOT add new logic in this substep — only the barrel and the build verification.

When done, run and report results for:
- pnpm --filter @starter/ui-renderer build
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-renderer)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files changed — expect only src/index.ts), build/test
results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so
the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/ui-renderer build` succeeds and emits `dist/index.js` (ESM), `dist/index.cjs` (CJS), and `dist/index.d.ts`.
- `pnpm -r typecheck` passes for `@starter/ui-renderer` (barrel resolves all re-exports).
- `pnpm vitest run` for `@starter/ui-renderer` — all tests from 03.2, 03.3, 03.4, and 03.5 still pass.
- `pnpm lint` passes on `packages/ui-renderer`.
- `pnpm format:check` passes on `packages/ui-renderer`.

## Done criteria

- `src/index.ts` re-exports the full public surface listed above and nothing else, with the headless-invariant leading comment retained.
- `tsup` build emits ESM + CJS + `.d.ts` for the barrel.
- All Phase 03 tests pass and the quality gates are green.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The ESLint flat config may flag `export *` — switch to explicit named re-exports and log.
- A consumer-facing type clash (e.g. two modules exporting the same name) may surface at the barrel — resolve by re-exporting one under an alias and log.
- `tsup` may not emit `.d.ts` for a pure barrel without extra config — if so, add `dts: { resolve: true }` or a `tsconfig`-driven `tsc --emitDeclarationOnly` step and log.
- A re-export from 03.5 may pull a React JSX type that requires `jsx: react-jsx` at build time — confirm the `react-library` tsconfig base covers it; if not, log.
