# Phase 01 — Theme · Substep 01.1 — Package scaffold

**Status:** not started
**Depends on:** 00.8
**Scope package:** `@starter/theme`

## Goal

Scaffold the `@starter/theme` workspace at `packages/theme/`: a `package.json` with the `@starter/theme` name, `private: true`, and an `exports` map; a `tsconfig.json` extending `@starter/tsconfig/react-library.json`; a tsup build config emitting ESM + CJS and copying the package's CSS; a Vitest config (jsdom) for the React-layer tests; and an ESLint flat config extending `@starter/eslint-config`. No source files are written in this substep — only the scaffolding that makes 01.2 onward buildable, typecheckable, testable, and lintable.

## Files

- `packages/theme/package.json` — `name: "@starter/theme"`, `private: true`, `version: "0.0.0"`, `type: "module"`, `exports` map (`.` → `dist/index.js`, plus `./tokens.css` and `./base.css` CSS entrypoints), `scripts` (`build`, `dev`, `test`, `test:watch`, `lint`, `typecheck`), `peerDependencies` (`react`, `react-dom`), `devDependencies` (`tsup`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `react`, `react-dom`, `@starter/tsconfig`, `@starter/eslint-config`, `typescript`).
- `packages/theme/tsconfig.json` — extends `@starter/tsconfig/react-library.json`; `include: ["src"]`, `outDir: dist`, declaration/composite inherited from the base.
- `packages/theme/tsup.config.ts` — `entry: ['src/index.ts']`, `format: ['esm', 'cjs']`, `dts: true`, `clean: true`, and a `copy` step (or `esbuildOptions`/plugin) that copies `src/tokens.css` and `src/base.css` into `dist/` so consumers (and the package's own CSS export) resolve post-build.
- `packages/theme/vitest.config.ts` — extends root Vitest base; `test.environment: 'jsdom'`, `setupFiles` importing `@testing-library/jest-dom`, include `src/**/*.test.{ts,tsx}`.
- `packages/theme/eslint.config.mjs` — flat config extending `@starter/eslint-config`'s react-library preset.
- `packages/theme/src/.gitkeep` — placeholder so `src/` exists for tsconfig include (removed implicitly once 01.2 adds real source).

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: scaffolding the @starter/theme package.

Read first (source of truth):
- docs/repository-structure.md  (packages/theme layout)
- docs/theming.md  (what the package must eventually contain)
- docs/tech-stack.md  (tsup, Vitest, CSS-variable theming)
- docs/implementation-plan/phase-01-theme/01-package-scaffold.md  (this substep)

Scope (do ONLY this): create the package scaffolding for packages/theme — NO source implementation files yet (no tokens.css, no ThemeProvider, no index.ts beyond an empty placeholder if needed for tsconfig to compile). Specifically:
1. packages/theme/package.json: name "@starter/theme", private true, version "0.0.0", type "module".
   - exports: "." -> "./dist/index.js" (with types "./dist/index.d.ts"), "./tokens.css" -> "./dist/tokens.css", "./base.css" -> "./dist/base.css".
   - scripts: build -> "tsup", dev -> "tsup --watch", test -> "vitest run", test:watch -> "vitest", lint -> "eslint .", typecheck -> "tsc --noEmit".
   - peerDependencies: react, react-dom (caret on a recent 18.x or 19.x — match whatever react version the root/other packages use).
   - devDependencies: tsup, vitest, jsdom, @testing-library/react, @testing-library/jest-dom, react, react-dom, @starter/tsconfig (workspace:*), @starter/eslint-config (workspace:*), typescript.
2. packages/theme/tsconfig.json extends "@starter/tsconfig/react-library.json"; include ["src"]; outDir "dist".
3. packages/theme/tsup.config.ts: entry src/index.ts, format ['esm','cjs'], dts true, clean true, and copy src/tokens.css + src/base.css into dist/ (use tsup's copy option or an esbuild plugin). The CSS files do not exist yet — that's fine, the copy is forward-looking; do not fail the build if they are absent during this substep's verification (use a glob that simply copies whatever exists).
4. packages/theme/vitest.config.ts: extends the root vitest config; test.environment jsdom; setupFiles importing '@testing-library/jest-dom' (e.g. a setup file at packages/theme/src/test-setup.ts); include src/**/*.test.{ts,tsx}.
5. packages/theme/eslint.config.mjs: flat config extending @starter/eslint-config react-library preset.
6. packages/theme/src/.gitkeep so the include path resolves.

Conventions:
- JSDoc on all public functions/types (none expected in this substep — it's config only).
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.

When done, run and report results for:
- pnpm install
- pnpm -r typecheck  (theme package should typecheck with the empty src)
- pnpm vitest run  (for @starter/theme — no tests yet; should exit 0 with "no tests found" or similar)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm install` succeeds and links `@starter/theme` into the workspace.
- `pnpm --filter @starter/theme typecheck` passes (empty `src/` is fine).
- `pnpm --filter @starter/theme lint` passes.
- `pnpm --filter @starter/theme test` exits cleanly (no tests yet).
- `pnpm --filter @starter/theme build` runs tsup without error (it may warn about an empty entry; that's acceptable for this substep).
- `pnpm format:check` passes on `packages/theme/**`.

## Done criteria

- The six scaffold files exist with the package name, exports map, tsconfig base, tsup ESM+CJS+CSS-copy config, vitest jsdom config, and eslint flat config as specified.
- `pnpm -r typecheck`, `pnpm lint`, `pnpm format:check` all green for the theme package.
- No source implementation files were added (deferred to 01.2+).
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The chosen React major version (18 vs 19) differs from what other workspaces expect — align to whatever Phase 00 / root pinned and log.
- tsup's CSS `copy` API differs across versions — use the documented option for the installed tsup version and log.
- `@starter/eslint-config` react-library preset isn't exported yet (Phase 00 may have only web/node presets) — extend the closest available preset and log a variation so 00.3 can be revisited.
