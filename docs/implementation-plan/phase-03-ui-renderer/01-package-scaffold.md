# Phase 03 — ui-renderer · Substep 03.1 — Package scaffold

**Status:** not started
**Depends on:** 02.5
**Scope package:** `@starter/ui-renderer`

## Goal

Scaffold the `@starter/ui-renderer` package at `packages/ui-renderer`: a `package.json` (scope `@starter/ui-renderer`, `private: true`, exports map, build/lint/test/typecheck scripts), a `tsconfig.json` extending `@starter/tsconfig/react-library.json`, a `tsup.config.ts` for ESM + CJS + `.d.ts` emit, a `vitest.config.ts` configured for **jsdom** + `@testing-library/react` (the renderer produces React DOM), an `eslint.config.mjs` extending `@starter/eslint-config`, and an empty `src/index.ts` placeholder so the package builds and is typecheckable before any registry/renderer code lands in 03.2–03.6. The renderer is **headless**: `deps` includes only `@starter/ui-spec` (workspace `workspace:*`) plus `react`/`react-dom` as peer deps — it must NOT import `@starter/ui-core` or `@starter/ui-ribbon`. devDeps include `@testing-library/react`, `@testing-library/jest-dom`, `vitest`, `tsup`, and the internal `@starter/tsconfig` / `@starter/eslint-config`.

## Files

- `packages/ui-renderer/package.json` — `name: "@starter/ui-renderer"`, `private: true`, `version: "0.0.0"`, `type: "module"`, `exports` map (`.` → dist ESM/CJS + types), `main`/`module`/`types`, scripts `build`, `dev`, `test`, `lint`, `typecheck`, `format:check`. `dependencies`: `@starter/ui-spec` (`workspace:*`). `peerDependencies`: `react`, `react-dom`. `devDependencies`: `@testing-library/react`, `@testing-library/jest-dom`, `vitest`, `jsdom`, `tsup`, `typescript`, `@testing-library/user-event` (optional), `@starter/tsconfig`, `@starter/eslint-config`, `react`/`react-dom` (for tests), `@types/react`/`@types/react-dom` `^19` (PV-005 — required for JSX typecheck), and `zod` (PV-009 — satisfies `@starter/ui-spec`'s `zod ^3.23.8` peerDependency; the registry `validate` runs Zod schemas and tests build `z.object(...)`).
- `packages/ui-renderer/tsconfig.json` — extends `@starter/tsconfig/react-library.json`; `include: ["src"]`, `outDir: dist`.
- `packages/ui-renderer/tsup.config.ts` — entry `src/index.ts`, format `['esm', 'cjs']`, `dts: true`, `clean: true`, `treeshake: true`; `external: ['react', 'react-dom', '@starter/ui-spec']`.
- `packages/ui-renderer/vitest.config.ts` — **standalone** (do NOT `extends` the root Vitest base — Vitest 4 merges `include` on extend, leaking the base's broad glob into nested `node_modules`; this is the established PV-005 pattern used by `@starter/theme` and `@starter/ui-spec`). Re-declare the needed fields directly: `environment: 'jsdom'`, `globals: true`, `setupFiles` registering `@testing-library/jest-dom` (e.g. a `src/test-setup.ts` that does `import '@testing-library/jest-dom'`), `include: ['src/**/*.test.{ts,tsx}']`, `passWithNoTests: true`, and the standard `exclude` (`**/node_modules/**`, `**/dist/**`, etc.).
- `packages/ui-renderer/eslint.config.mjs` — extends `@starter/eslint-config` (react-library flat preset).
- `packages/ui-renderer/src/index.ts` — empty barrel placeholder (`export {};`) so the build is non-empty.
- `packages/ui-renderer/.gitignore` — ignores `dist/`, `node_modules/`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-renderer section: folder layout, "Consumes only @starter/ui-spec. The registry is populated by ui-core/ui-ribbon importing it.")
- docs/architecture.md  (ui-renderer ─► ui-spec; renderer does NOT import ui-core/ui-ribbon)
- docs/schema-driven-ui.md  (the renderer package, registry, <SchemaUI>)
- docs/implementation-plan/phase-03-ui-renderer/01-package-scaffold.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-renderer/package.json:
   - name "@starter/ui-renderer", private true, version "0.0.0", type "module".
   - exports map: "." with import → "./dist/index.js", require → "./dist/index.cjs", types → "./dist/index.d.ts".
   - main "./dist/index.cjs", module "./dist/index.js", types "./dist/index.d.ts".
   - scripts: build "tsup", dev "tsup --watch", test "vitest run", typecheck "tsc --noEmit",
     lint "eslint .", format:check "prettier --check .".
   - dependencies: "@starter/ui-spec": "workspace:*".
   - peerDependencies: react, react-dom (peer versions matching the rest of the monorepo).
   - devDependencies: @testing-library/react, @testing-library/jest-dom, @testing-library/user-event,
     vitest, jsdom, tsup, typescript, react, react-dom, @types/react, @types/react-dom (PV-005 — JSX
     typecheck), zod (PV-009 — satisfies @starter/ui-spec's zod peerDep; tests build z.object(...) and
     registry validate runs Zod schemas), @starter/tsconfig, @starter/eslint-config.
2. Create packages/ui-renderer/tsconfig.json extending @starter/tsconfig/react-library.json,
   include ["src"], outDir "dist".
3. Create packages/ui-renderer/tsup.config.ts: entry src/index.ts, format ['esm','cjs'], dts true,
   clean true, treeshake true, external ['react','react-dom','@starter/ui-spec'].
4. Create packages/ui-renderer/vitest.config.ts as a STANDALONE config (do NOT `extends` the root base —
   Vitest 4 merges `include` on extend and would leak the base's broad glob into nested node_modules,
   matching the PV-005 issue hit by @starter/theme/@starter/ui-spec). Re-declare the fields directly:
   environment 'jsdom', globals true, passWithNoTests true, setupFiles ['./src/test-setup.ts']
   (create src/test-setup.ts that does `import '@testing-library/jest-dom'`), include ['src/**/*.test.{ts,tsx}'],
   and exclude the standard paths.
5. Create packages/ui-renderer/eslint.config.mjs extending @starter/eslint-config (react-library preset).
6. Create packages/ui-renderer/src/index.ts as an empty barrel: `export {};`.
7. Create packages/ui-renderer/.gitignore ignoring dist/ and node_modules/.

Conventions:
- The renderer is HEADLESS: it depends only on @starter/ui-spec + React. Do NOT add @starter/ui-core
  or @starter/ui-ribbon as deps. State this invariant in a JSDoc/leading comment on src/index.ts.
- JSDoc on all public functions, types, and React component props (N/A for this scaffold step, but keep
  the placeholder file tidy with the headless-invariant comment above).
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.

When done, run and report results for:
- pnpm install
- pnpm --filter @starter/ui-renderer build
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-renderer — no tests yet, should be a no-op/pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation
from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log
a PLANVARIATION.
```

## Test plan

- `pnpm install` succeeds and `@starter/ui-renderer` is linked into the workspace.
- `pnpm --filter @starter/ui-renderer build` runs `tsup` and emits `dist/index.js`, `dist/index.cjs`, `dist/index.d.ts`.
- `pnpm -r typecheck` passes for `@starter/ui-renderer` (empty barrel typechecks).
- `pnpm vitest run` for `@starter/ui-renderer` passes (no tests yet — Vitest reports "no test files found" without failing, or passes an empty suite).
- `pnpm lint` passes on `packages/ui-renderer`.
- `pnpm format:check` passes on `packages/ui-renderer`.
- `package.json` does NOT list `@starter/ui-core` or `@starter/ui-ribbon` as deps or peerDeps (headless invariant).

## Done criteria

- All seven files exist with the contents described above.
- `tsup` build emits ESM + CJS + `.d.ts` for the empty barrel.
- `package.json` `dependencies` contains only `@starter/ui-spec` (`workspace:*`); `peerDependencies` contains only `react`/`react-dom`.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `@starter/tsconfig` `react-library.json` base may not exist yet if Phase 00 deviated — fall back to extending `./base.json` (with `jsx: react-jsx` + DOM lib) directly and log.
- `tsup` may require a specific Node version incompatible with the locked runtime — fall back to `tsc` emitting declarations + a `rollup`/`unbuild` build, and log.
- The `@starter/eslint-config` react-library flat preset may not be available — use the closest available preset (or skip React-specific rules) and log.
- Vitest base config shape from 00.6 may have changed — adapt the `vitest.config.ts` extend syntax (including `environment: 'jsdom'`) and log.
- `@testing-library/jest-dom` versioning may require a specific setup-file import style — adapt and log.
