# Phase 04 — ui-core · Substep 04.1 — Package scaffold + registry self-registration pattern

**Status:** not started
**Depends on:** 03.6, 01.6, 02.5
**Scope package:** `@starter/ui-core`

## Goal

Scaffold the `@starter/ui-core` package at `packages/ui-core`: a `package.json` (scope `@starter/ui-core`, `private: true`, `exports` map, build/lint/test/typecheck scripts), a `tsconfig.json` extending `@starter/tsconfig/react-library.json`, a `tsup.config.ts` for ESM + CJS + `.d.ts` emit with component CSS bundled/copied into `dist/`, a `vitest.config.ts` configured for **jsdom** + `@testing-library/react` + `@testing-library/user-event`, an `eslint.config.mjs` extending `@starter/eslint-config`'s react-library preset, and the atomic-level folder skeleton (`src/atoms/`, `src/molecules/`, `src/organisms/`, `src/templates/`). `dependencies` include `@starter/theme` (`workspace:*`), `@starter/ui-spec` (`workspace:*`), and `@starter/ui-renderer` (`workspace:*`); `peerDependencies` include `react`/`react-dom`; `devDependencies` include the Testing Library stack + `vitest` + `tsup` + internal config packages. This substep also establishes the **registry self-registration pattern**: a small `registerAll()` helper plus a module side-effect registration path, proven by a smoke test that imports the package and confirms a sample spec lands in the renderer registry. The placeholder barrel (`src/index.ts`) and a sample atom folder demonstrate the pattern that every component substep 04.2–04.13 will reuse.

## Files

- `packages/ui-core/package.json` — `name: "@starter/ui-core"`, `private: true`, `version: "0.0.0"`, `type: "module"`, `exports` map (`.` → dist ESM/CJS + types; CSS entry if applicable), `main`/`module`/`types`, scripts `build`, `dev`, `test`, `lint`, `typecheck`, `format:check`. `dependencies`: `@starter/theme` (`workspace:*`), `@starter/ui-spec` (`workspace:*`), `@starter/ui-renderer` (`workspace:*`). `peerDependencies`: `react`, `react-dom`. `devDependencies`: `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `vitest`, `jsdom`, `tsup`, `typescript`, `react`, `react-dom`, `@starter/tsconfig`, `@starter/eslint-config`.
- `packages/ui-core/tsconfig.json` — extends `@starter/tsconfig/react-library.json`; `include: ["src"]`, `outDir: dist`.
- `packages/ui-core/tsup.config.ts` — entry `src/index.ts`, format `['esm', 'cjs']`, `dts: true`, `clean: true`, `treeshake: true`; `external: ['react', 'react-dom', '@starter/theme', '@starter/ui-spec', '@starter/ui-renderer']`; a CSS copy/bundle step that ships each component's `.css` into `dist/` (e.g. via `esbuildOptions`/plugin or a `copy` glob over `src/**/*.css`).
- `packages/ui-core/vitest.config.ts` — references the root Vitest base; `environment: 'jsdom'`; `setupFiles` registering `@testing-library/jest-dom`; `include: ['src/**/*.test.{ts,tsx}']`.
- `packages/ui-core/eslint.config.mjs` — flat config extending `@starter/eslint-config` (react-library preset).
- `packages/ui-core/src/index.ts` — placeholder barrel that imports a sample atom folder and calls `registerAll()`, re-exporting the registry and any sample exports. Establishes the side-effect registration contract.
- `packages/ui-core/src/registry.ts` — `registerAll()` helper that imports `@starter/ui-renderer`'s `register` and registers each component's spec + component (initially a sample/placeholder atom, extended by 04.14 to import every component folder). JSDoc on `registerAll`.
- `packages/ui-core/src/atoms/.gitkeep` — placeholder so the `atoms/` folder exists (removed implicitly once 04.2 adds the first real atom folder).
- `packages/ui-core/src/molecules/.gitkeep` — placeholder for the `molecules/` folder.
- `packages/ui-core/src/organisms/.gitkeep` — placeholder for the `organisms/` folder.
- `packages/ui-core/src/templates/.gitkeep` — placeholder for the `templates/` folder.
- `packages/ui-core/src/registry.test.ts` — smoke test that imports the package (or `registerAll()`) and asserts a sample spec is registered into `@starter/ui-renderer`'s registry (`lookup` resolves it); uses `clearRegistry()` in `beforeEach` for isolation.
- `packages/ui-core/.gitignore` — ignores `dist/`, `node_modules/`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: scaffolding the @starter/ui-core package
and establishing the registry self-registration pattern.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-core layout: src/atoms| molecules| organisms| templates/ + index.ts; deps react, @starter/theme, @starter/ui-spec, @starter/ui-renderer; build via tsup)
- docs/ui-library.md  (per-component folder pattern; atomic levels; lower-only dependency rule; self-registration via registry.register)
- docs/schema-driven-ui.md  (registry.register(spec) indexes by name; apps `import '@starter/ui-core'` to populate the registry; registry from @starter/ui-renderer)
- docs/theming.md  (components consume `var(--token)`; never hard-coded)
- docs/architecture.md  (ui-core ─► theme + ui-spec; ui-ribbon ─► ui-core; the registry lives in ui-renderer)
- docs/implementation-plan/phase-03-ui-renderer/02-registry.md  (register(spec, component) signature; lookup; clearRegistry)
- docs/implementation-plan/phase-04-ui-core/01-package-scaffold.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-core/package.json:
   - name "@starter/ui-core", private true, version "0.0.0", type "module".
   - exports map: "." with import -> "./dist/index.js", require -> "./dist/index.cjs", types -> "./dist/index.d.ts".
   - main "./dist/index.cjs", module "./dist/index.js", types "./dist/index.d.ts".
   - scripts: build "tsup", dev "tsup --watch", test "vitest run", typecheck "tsc --noEmit",
     lint "eslint .", format:check "prettier --check .".
   - dependencies: "@starter/theme": "workspace:*", "@starter/ui-spec": "workspace:*",
     "@starter/ui-renderer": "workspace:*".
   - peerDependencies: react, react-dom (versions matching the rest of the monorepo).
   - devDependencies: @testing-library/react, @testing-library/jest-dom, @testing-library/user-event,
     vitest, jsdom, tsup, typescript, react, react-dom, @starter/tsconfig (workspace:*),
     @starter/eslint-config (workspace:*).
2. Create packages/ui-core/tsconfig.json extending @starter/tsconfig/react-library.json; include ["src"]; outDir "dist".
3. Create packages/ui-core/tsup.config.ts: entry src/index.ts, format ['esm','cjs'], dts true, clean true,
   treeshake true, external ['react','react-dom','@starter/theme','@starter/ui-spec','@starter/ui-renderer'],
   plus a CSS copy step that ships src/**/*.css into dist/ (forward-looking — the CSS files arrive in 04.2+;
   the copy must not fail the build if no CSS exists yet). Keep CSS as separate side-effect imports per
   component (do NOT inline them into JS) so consumers' bundlers can tree-shake.
4. Create packages/ui-core/vitest.config.ts referencing the root Vitest base; environment 'jsdom';
   setupFiles registering '@testing-library/jest-dom'; include ['src/**/*.test.{ts,tsx}'].
5. Create packages/ui-core/eslint.config.mjs extending @starter/eslint-config (react-library preset).
6. Create the four atomic-level folders with a .gitkeep in each: src/atoms/, src/molecules/,
   src/organisms/, src/templates/.
7. Create packages/ui-core/src/registry.ts:
   - `import { register } from '@starter/ui-renderer'`.
   - `export function registerAll(): void` that registers each component's spec + component. Initially
     register a SINGLE placeholder/sample atom (e.g. a trivial `Sample` component with a minimal spec)
     to prove the pattern; document that 04.14 replaces the body with imports of every component folder.
   - JSDoc on registerAll explaining the self-registration contract: an app `import '@starter/ui-core'`
     triggers `registerAll()` as a module side effect, populating the renderer registry.
8. Create packages/ui-core/src/index.ts: import './registry' (or call registerAll()) for the side effect,
   and re-export `registerAll` plus the sample component + its spec. Add a leading JSDoc/comment stating the
   self-registration invariant ("Importing this package populates @starter/ui-renderer's registry").
9. Create packages/ui-core/src/registry.test.ts:
   - `import { clearRegistry, getRegistry, lookup } from '@starter/ui-renderer'`.
   - `import './registry'` (or `import { registerAll } from './registry'` then call it) to trigger registration.
   - `beforeEach(() => clearRegistry())` then re-run registration inside the test (since clearRegistry
     empties the module-level map, each test must re-import/re-register — structure the test so registerAll
     is called after clearRegistry).
   - Assert the sample spec is registered: `lookup('Sample')` resolves; `getRegistry().size >= 1`.
10. Create packages/ui-core/.gitignore ignoring dist/ and node_modules/.

Conventions:
- JSDoc on all public functions, types, and React component props (registry.ts registerAll; the sample
  component's props).
- Exact package names + folder layout from docs/repository-structure.md.
- Per-component folder pattern from docs/ui-library.md where applicable (the sample atom may live in a
  minimal src/atoms/sample/ folder to demonstrate the pattern — index.ts, Sample.tsx, types.ts, sample.css,
  Sample.spec.ts — but keep it minimal; 04.2 introduces the first real atom).
- TypeScript strict; no `any` without justification.
- The registry self-registration pattern is the load-bearing contract of this substep: importing the
  package MUST populate @starter/ui-renderer's registry. Do NOT skip the smoke test.

When done, run and report results for:
- pnpm install
- pnpm --filter @starter/ui-core build
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-core — registry.test.ts must pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from
the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a
PLANVARIATION.
```

## Test plan

- `pnpm install` succeeds and `@starter/ui-core` is linked into the workspace.
- `pnpm --filter @starter/ui-core build` runs `tsup` and emits `dist/index.js`, `dist/index.cjs`, `dist/index.d.ts` (the CSS copy step is a no-op if no CSS exists yet).
- `pnpm -r typecheck` passes for `@starter/ui-core` (registry.ts, index.ts, the sample atom, and registry.test.ts typecheck).
- `pnpm vitest run` for `@starter/ui-core` passes:
  - `registry.test.ts`: after `registerAll()` runs, `lookup('Sample')` resolves the sample spec; `getRegistry().size >= 1`; `clearRegistry()` empties the registry (a subsequent `lookup('Sample')` throws).
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.
- `package.json` `dependencies` lists `@starter/theme`, `@starter/ui-spec`, `@starter/ui-renderer` (all `workspace:*`); `peerDependencies` lists only `react`/`react-dom`.

## Done criteria

- All scaffold files exist with the contents described above; the four atomic-level folders exist with `.gitkeep` placeholders.
- `registry.ts` exposes a JSDoc'd `registerAll()` that calls `register(spec, Component)` from `@starter/ui-renderer`; `src/index.ts` triggers registration as a module side effect.
- `registry.test.ts` proves the self-registration contract: importing the package / calling `registerAll()` populates the registry; `lookup` resolves the sample spec.
- `tsup` build emits ESM + CJS + `.d.ts`.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `@starter/tsconfig` `react-library.json` base may not exist yet if Phase 00 deviated — fall back to extending `./base.json` (with `jsx: react-jsx` + DOM lib) directly and log.
- `tsup`'s CSS copy/bundle API differs across versions — use the documented option for the installed tsup version (or an esbuild plugin) and log; ensure the build does not fail when no CSS files are present yet.
- The `@starter/ui-renderer` `register` signature may have deviated from `register(spec, component)` (e.g. `register(spec)` with the component embedded in the spec) — adapt `registerAll()` to the actual signature and log.
- The `@starter/eslint-config` react-library preset may not be exported — extend the closest available preset and log.
- Vitest base config shape from 00.6 may have changed — adapt the `vitest.config.ts` extend syntax and log.
- `registry.test.ts` isolation with `clearRegistry()` + module side effects may require calling `registerAll()` explicitly inside each test (since `import` side effects run once) — structure the test to call `registerAll()` after `clearRegistry()` and log the approach.
