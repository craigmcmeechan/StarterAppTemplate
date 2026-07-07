# Phase 02 — ui-spec · Substep 02.1 — Package scaffold

**Status:** not started
**Depends on:** 00.8
**Scope package:** `@starter/ui-spec`

## Goal

Scaffold the `@starter/ui-spec` package at `packages/ui-spec`: a `package.json` (scope `@starter/ui-spec`, `private: true`, exports map, build/lint/test/typecheck scripts), a `tsconfig.json` extending `@starter/tsconfig/react-library.json`, a `tsup.config.ts` for ESM + CJS + `.d.ts` emit, a `vitest.config.ts` extending the root Vitest base, an `eslint.config.mjs` extending `@starter/eslint-config`, and an empty `src/index.ts` placeholder so the package builds and is typecheckable before any schema code lands in 02.2–02.5. devDeps: `zod`, `tsup`, `vitest`, `typescript`, plus the internal `@starter/tsconfig` and `@starter/eslint-config`.

## Files

- `packages/ui-spec/package.json` — `name: "@starter/ui-spec"`, `private: true`, `version: "0.0.0"`, `type: "module"`, `exports` map (`.` → dist ESM/CJS + types), `main`/`module`/`types`, scripts `build`, `dev`, `test`, `lint`, `typecheck`, `format:check`. devDeps: `zod`, `tsup`, `vitest`, `typescript`, `@starter/tsconfig`, `@starter/eslint-config`.
- `packages/ui-spec/tsconfig.json` — extends `@starter/tsconfig/react-library.json`; `include: ["src"]`, `outDir: dist`.
- `packages/ui-spec/tsup.config.ts` — entry `src/index.ts`, format `['esm', 'cjs']`, `dts: true`, `clean: true`, `treeshake: true`.
- `packages/ui-spec/vitest.config.ts` — extends/references the root Vitest base; `include: ['src/**/*.test.ts']`.
- `packages/ui-spec/eslint.config.mjs` — extends `@starter/eslint-config` (react-library preset or the closest available flat preset).
- `packages/ui-spec/src/index.ts` — empty barrel placeholder (`export {};`) so the build is non-empty.
- `packages/ui-spec/.gitignore` — ignores `dist/`, `node_modules/`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-spec section: folder layout, "No React, no UI — pure schemas and types")
- docs/architecture.md  (ui-spec is a leaf-ish dependency; consumed by ui-core/ui-ribbon/ui-renderer/storybook)
- docs/tech-stack.md  (Zod is the validation lib for @starter/ui-spec)
- docs/implementation-plan/phase-02-ui-spec/01-package-scaffold.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-spec/package.json:
   - name "@starter/ui-spec", private true, version "0.0.0", type "module".
   - exports map: "." with import → "./dist/index.js", require → "./dist/index.cjs", types → "./dist/index.d.ts".
   - main "./dist/index.cjs", module "./dist/index.js", types "./dist/index.d.ts".
   - scripts: build "tsup", dev "tsup --watch", test "vitest run", typecheck "tsc --noEmit",
     lint "eslint .", format:check "prettier --check .".
   - devDependencies: zod, tsup, vitest, typescript, @starter/tsconfig, @starter/eslint-config.
2. Create packages/ui-spec/tsconfig.json extending @starter/tsconfig/react-library.json, include ["src"],
   outDir "dist".
3. Create packages/ui-spec/tsup.config.ts: entry src/index.ts, format ['esm','cjs'], dts true,
   clean true, treeshake true.
4. Create packages/ui-spec/vitest.config.ts referencing the root Vitest base; include
   ['src/**/*.test.ts'].
5. Create packages/ui-spec/eslint.config.mjs extending @starter/eslint-config.
6. Create packages/ui-spec/src/index.ts as an empty barrel: `export {};`.
7. Create packages/ui-spec/.gitignore ignoring dist/ and node_modules/.

Conventions:
- JSDoc on all public functions, types, and React component props (N/A for this scaffold step, but keep
  the placeholder file tidy).
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.

When done, run and report results for:
- pnpm install
- pnpm --filter @starter/ui-spec build
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-spec — no tests yet, should be a no-op/pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation
from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log
a PLANVARIATION.
```

## Test plan

- `pnpm install` succeeds and `@starter/ui-spec` is linked into the workspace.
- `pnpm --filter @starter/ui-spec build` runs `tsup` and emits `dist/index.js`, `dist/index.cjs`, `dist/index.d.ts`.
- `pnpm -r typecheck` passes for `@starter/ui-spec` (empty barrel typechecks).
- `pnpm vitest run` for `@starter/ui-spec` passes (no tests yet — Vitest reports "no test files found" without failing, or passes an empty suite).
- `pnpm lint` passes on `packages/ui-spec`.
- `pnpm format:check` passes on `packages/ui-spec`.

## Done criteria

- All seven files exist with the contents described above.
- `tsup` build emits ESM + CJS + `.d.ts` for the empty barrel.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `@starter/tsconfig` `react-library.json` base may not exist yet if Phase 00 deviated — fall back to extending `./base.json` directly and log.
- `tsup` may require a specific Node version incompatible with the locked runtime — fall back to `tsc` emitting declarations + a `rollup`/`unbuild` build, and log.
- The `@starter/eslint-config` flat preset for a non-React package may not be available — use the closest available preset (or skip React-specific rules) and log.
- Vitest base config shape from 00.6 may have changed — adapt the `vitest.config.ts` extend syntax and log.
