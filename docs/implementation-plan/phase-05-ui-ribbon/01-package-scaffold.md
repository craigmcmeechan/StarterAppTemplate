# Phase 05 — ui-ribbon · Substep 05.1 — Package scaffold

**Status:** not started
**Depends on:** 04.14
**Scope package:** `@starter/ui-ribbon`

## Goal

Scaffold the `@starter/ui-ribbon` package at `packages/ui-ribbon`: a `package.json` (scope `@starter/ui-ribbon`, `private: true`, exports map, build/lint/test/typecheck scripts), a `tsconfig.json` extending `@starter/tsconfig/react-library.json`, a `tsup.config.ts` for ESM + CJS + `.d.ts` emit **with CSS bundling** (the ribbon ships component CSS), a `vitest.config.ts` configured for **jsdom** + `@testing-library/react`, an `eslint.config.mjs` extending `@starter/eslint-config`, and an empty `src/index.ts` placeholder so the package builds and is typecheckable before any ribbon code lands in 05.2–05.6. `deps` includes `@starter/ui-core` (`workspace:*`, reused atoms), `@starter/ui-spec`, `@starter/ui-renderer` (for self-registration), and `@starter/theme`; `peerDependencies` includes `react`/`react-dom`. devDeps include `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `vitest`, `tsup`, and the internal `@starter/tsconfig` / `@starter/eslint-config`.

## Files

- `packages/ui-ribbon/package.json` — `name: "@starter/ui-ribbon"`, `private: true`, `version: "0.0.0"`, `type: "module"`, `exports` map (`.` → dist ESM/CJS + types), `main`/`module`/`types`, scripts `build`, `dev`, `test`, `lint`, `typecheck`, `format:check`. `dependencies`: `@starter/ui-core` (`workspace:*`), `@starter/ui-spec` (`workspace:*`), `@starter/ui-renderer` (`workspace:*`), `@starter/theme` (`workspace:*`). `peerDependencies`: `react`, `react-dom`. `devDependencies`: `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `vitest`, `jsdom`, `tsup`, `typescript`, `react`, `react-dom`, `@starter/tsconfig`, `@starter/eslint-config`.
- `packages/ui-ribbon/tsconfig.json` — extends `@starter/tsconfig/react-library.json`; `include: ["src"]`, `outDir: dist`.
- `packages/ui-ribbon/tsup.config.ts` — entry `src/index.ts`, format `['esm', 'cjs']`, `dts: true`, `clean: true`, `treeshake: true`; CSS handling so component `*.css` imports are bundled into the dist (e.g. load `*.css` files via `tsup`'s CSS support or a post-build copy); `external: ['react', 'react-dom', '@starter/ui-core', '@starter/ui-spec', '@starter/ui-renderer', '@starter/theme']`.
- `packages/ui-ribbon/vitest.config.ts` — references the root Vitest base; `environment: 'jsdom'`; `setupFiles` registering `@testing-library/jest-dom`; `include: ['src/**/*.test.{ts,tsx}']`.
- `packages/ui-ribbon/eslint.config.mjs` — extends `@starter/eslint-config` (react-library flat preset).
- `packages/ui-ribbon/src/index.ts` — empty barrel placeholder (`export {};`) with a leading comment stating the reuse invariant: this package reuses `@starter/ui-core` atoms and self-registers its specs into `@starter/ui-renderer` on import.
- `packages/ui-ribbon/.gitignore` — ignores `dist/`, `node_modules/`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-ribbon section: folder layout src/atoms, src/molecules, src/organisms, src/index.ts; deps react, @starter/{ui-core,theme,ui-spec,ui-renderer})
- docs/architecture.md  (ui-ribbon ─► ui-core, theme, ui-spec; also self-registers into ui-renderer)
- docs/ui-library.md  (per-component folder pattern; atomic levels; reuse of ui-core atoms; ComponentSpec contract; self-registration barrel pattern)
- docs/schema-driven-ui.md  (registry self-registration on import: ui-core/ui-ribbon import every component folder and call registry.register(spec))
- docs/implementation-plan/phase-05-ui-ribbon/01-package-scaffold.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-ribbon/package.json:
   - name "@starter/ui-ribbon", private true, version "0.0.0", type "module".
   - exports map: "." with import → "./dist/index.js", require → "./dist/index.cjs", types → "./dist/index.d.ts".
   - main "./dist/index.cjs", module "./dist/index.js", types "./dist/index.d.ts".
   - scripts: build "tsup", dev "tsup --watch", test "vitest run", typecheck "tsc --noEmit",
     lint "eslint .", format:check "prettier --check .".
   - dependencies: "@starter/ui-core": "workspace:*", "@starter/ui-spec": "workspace:*",
     "@starter/ui-renderer": "workspace:*", "@starter/theme": "workspace:*".
   - peerDependencies: react, react-dom (peer versions matching the rest of the monorepo).
   - devDependencies: @testing-library/react, @testing-library/jest-dom, @testing-library/user-event,
     vitest, jsdom, tsup, typescript, react, react-dom, @starter/tsconfig, @starter/eslint-config.
2. Create packages/ui-ribbon/tsconfig.json extending @starter/tsconfig/react-library.json,
   include ["src"], outDir "dist".
3. Create packages/ui-ribbon/tsup.config.ts: entry src/index.ts, format ['esm','cjs'], dts true,
   clean true, treeshake true; ensure component *.css imports are bundled into the dist (use tsup's CSS
   handling or a post-build copy of dist CSS). external ['react','react-dom','@starter/ui-core',
   '@starter/ui-spec','@starter/ui-renderer','@starter/theme'].
4. Create packages/ui-ribbon/vitest.config.ts referencing the root Vitest base; environment 'jsdom';
   setupFiles registering '@testing-library/jest-dom'; include ['src/**/*.test.{ts,tsx}'].
5. Create packages/ui-ribbon/eslint.config.mjs extending @starter/eslint-config (react-library preset).
6. Create packages/ui-ribbon/src/index.ts as an empty barrel: `export {};` with a leading comment stating
   the reuse + self-registration invariants (reuses @starter/ui-core atoms; self-registers its specs into
   @starter/ui-renderer on import — to be wired in 05.6).
7. Create packages/ui-ribbon/.gitignore ignoring dist/ and node_modules/.
8. Create the empty atomic-level folders packages/ui-ribbon/src/atoms/, src/molecules/, src/organisms/
   (with a .gitkeep each) so the layout from docs/repository-structure.md is present.

Conventions:
- JSDoc on all public functions, types, and React component props (N/A for this scaffold step, but keep
  the placeholder file tidy with the invariant comment above).
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.
- This package REUSES @starter/ui-core atoms — do NOT duplicate Button/Icon/Text/Label styles here.

When done, run and report results for:
- pnpm install
- pnpm --filter @starter/ui-ribbon build
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-ribbon — no tests yet, should be a no-op/pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation
from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log
a PLANVARIATION.
```

## Test plan

- `pnpm install` succeeds and `@starter/ui-ribbon` is linked into the workspace.
- `pnpm --filter @starter/ui-ribbon build` runs `tsup` and emits `dist/index.js`, `dist/index.cjs`, `dist/index.d.ts` (CSS bundling is wired but no component CSS exists yet — build still succeeds).
- `pnpm -r typecheck` passes for `@starter/ui-ribbon` (empty barrel typechecks).
- `pnpm vitest run` for `@starter/ui-ribbon` passes (no tests yet — Vitest reports "no test files found" without failing, or passes an empty suite).
- `pnpm lint` passes on `packages/ui-ribbon`.
- `pnpm format:check` passes on `packages/ui-ribbon`.
- `package.json` `dependencies` includes `@starter/ui-core`, `@starter/ui-spec`, `@starter/ui-renderer`, `@starter/theme` (all `workspace:*`); `peerDependencies` includes only `react`/`react-dom`.

## Done criteria

- All files/folders exist with the contents described above; `src/atoms/`, `src/molecules/`, `src/organisms/` are present (with `.gitkeep`).
- `tsup` build emits ESM + CJS + `.d.ts` for the empty barrel; CSS handling is configured.
- `package.json` declares the four internal `workspace:*` deps and the React peer deps.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `@starter/tsconfig` `react-library.json` base may not exist yet if Phase 00 deviated — fall back to extending `./base.json` (with `jsx: react-jsx` + DOM lib) directly and log.
- `tsup` CSS bundling may need an extra plugin/flag (or a post-build `cp` of `*.css` into `dist/`) — pick the supported approach and log.
- The `@starter/eslint-config` react-library flat preset may not be available — use the closest available preset (or skip React-specific rules) and log.
- Vitest base config shape from 00.6 may have changed — adapt the `vitest.config.ts` extend syntax (including `environment: 'jsdom'`) and log.
- `@testing-library/jest-dom` versioning may require a specific setup-file import style — adapt and log.
- `@starter/ui-core` (Phase 04) may not have exported the exact atom surface this phase expects to reuse (`Button`/`Icon`/`Text`/`Label`) — flag the mismatch for the review sub-agent to reconcile with the Phase 04 plan, and log a PLANVARIATION.
