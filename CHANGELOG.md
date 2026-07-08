# Changelog

All notable changes to StarterAppTemplate are recorded here. This project is built substep-by-substep; one entry is added per committed substep.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Conventional Commits](https://www.conventionalcommits.org/).

## Entry format

Each substep adds a bullet under `## [Unreleased]` in this form:

```
- `<phase>/<substep>` <Conventional-Commit-type>(<scope>): <summary> — <commit-hash>
```

Example:

```
- `01/01.4` feat(theme): add ThemeProvider with persistence — abc1234
```

When a milestone/phase is merged to `main`, its entries move under a dated `## [<version>] - YYYY-MM-DD` heading (versioning via Changesets — see [ADR/plan], Phase 10).

## [Unreleased]

### Added

- `docs/framework` docs: add the sub-agent orchestration framework — CLAUDE.md, AGENTS.md, CHANGELOG.md, PLANVARIATIONS.md, and the phased implementation plan under `docs/implementation-plan/`. No application code yet; this pass stops for review before code substeps begin.
- `00/00.1` chore(root): scaffold root manifest + pnpm workspace — `package.json` (turbo-proxy scripts, engines, packageManager), `pnpm-workspace.yaml`, `.npmrc`, `.nvmrc`; `pnpm install` green, lockfile generated.
- `00/00.2` feat(tsconfig): add `@starter/tsconfig` shared bases (base/web/node/react-library/tauri) — strict JSON, extends chains resolve; `tsc` validation deferred to 00.5 (no TS installed yet).
- `00/00.3` feat(eslint-config): add `@starter/eslint-config` flat-config presets (base/web/node/react-library) built ESM-only via tsup; react/jsx-a11y via FlatCompat. Also exposes raw `.json` subpaths in `@starter/tsconfig` exports so both `extends` forms resolve. See PV-001.
- `00/00.4` chore(root): add root ESLint flat config (`eslint.config.mjs` composing `@starter/eslint-config` presets with per-glob overlays) + `.prettierrc`/`.prettierignore` + root `lint`/`format`/`format:check` scripts (direct; turbo wiring in 00.5). `pnpm format` normalises the repo to `printWidth: 100` (~38 files reformatted). `pnpm lint` + `pnpm format:check` green.
- `00/00.5` chore(root): add `turbo.json` (v2 `tasks`: build/dev/lint/test/typecheck/storybook/build-storybook/desktop:dev/desktop:build + `globalDependencies`) + root `tsconfig.json` (extends `@starter/tsconfig/base.json`, `references: []` empty) + `turbo`/`typescript` root devDeps; switch `dev`/`build`/`test`/`typecheck` to `turbo run …`. Fix `@starter/eslint-config/src/env.d.ts` (restore true ambient `declare module 'eslint-config-prettier'` — 00.4's top-level `import type` had turned it into a no-op augmentation, causing TS7016). `pnpm typecheck` + `pnpm lint` + `pnpm format:check` green. See PV-002.
- `00/00.6` test(root): add Vitest base (`vitest.config.ts` jsdom/globals/v8 coverage/passWithNoTests) + `vitest.workspace.ts` (root project + `packages/*`/`apps/*` forward-looking) + `sanity.test.ts` + `vitest`/`@vitest/coverage-v8`/`jsdom`/`@testing-library/{react,jest-dom}` root devDeps; `test: vitest run`, `test:watch: vitest`. `pnpm test` green (sanity 1 passed); coverage provider loads. See PV-003.
- `00/00.7` ci(root): add `.github/workflows/ci.yml` (push/PR on `main`+`feat/**`; pnpm 10.30 + Node 20 + frozen lockfile; gates `pnpm typecheck && pnpm lint && pnpm test && pnpm build`; `turbo run build-storybook` with `continue-on-error`; TURBO_TOKEN/TURBO_TEAM secret placeholders) + `turbo.json` `globalEnv`. Gates green locally. See PV-004.
- `00/00.8` chore(root): add Husky v9 + lint-staged pre-commit guardrail — `prepare: husky`, `.husky/pre-commit` (`pnpm exec lint-staged`), lint-staged config (`*.{ts,tsx,js,mjs,cjs}: eslint --fix && prettier --write`, `*.{json,md,css,yml,yaml}: prettier --write`), `.husky/_/` gitignored. `core.hooksPath=.husky/_`; config parses; gates green.
- `01/01.1` feat(theme): scaffold `@starter/theme` package — `package.json` (dual ESM+CJS `exports`, `./tokens.css` + `./base.css`, react/react-dom `^19` peers), `tsconfig.json` (extends `@starter/tsconfig/react-library.json`, composite+`noEmit`), `tsup.config.ts` (ESM+CJS+dts, `onSuccess` CSS copy), `vitest.config.ts` (jsdom + jest-dom setup), `eslint.config.mjs` (`[...reactLibrary]`), `src/index.ts` placeholder + `src/test-setup.ts`. Also fixes: `@starter/eslint-config/base` gains a global `ignores` entry (per-package `eslint .` no longer lints `dist/`); root `eslint.config.mjs` scopes `reactLibrary` to `packages/theme` + `packages/ui-renderer` (JSX parser for root lint); root vitest `exclude` → `**/node_modules/**` and root workspace project made standalone (Vitest merges `include` on extend, leaking the broad glob and scanning nested `node_modules` type-tests); `@starter/eslint-config` gains `"prepare": "tsup"` + `.npmrc` `enable-pre-post-scripts=true` so the preset's gitignored `dist/` is built on install (CI's lint-before-build otherwise can't resolve `@starter/eslint-config/base`); lint-staged `*.{ts,tsx,js,mjs,cjs}` task switched from `"eslint --fix && prettier --write"` to the array `["eslint --fix", "prettier --write"]` (lint-staged runs without a shell, so `&&`/`--write` were being passed to eslint). Added `@types/react`/`@types/react-dom` `^19`. Gates green. See PV-005.
- `01/01.2` feat(theme): add design tokens + base CSS — `src/tokens.css` (light defaults under `:root, [data-theme='light']`, dark overrides under `[data-theme='dark']`, OS-dark default under `@media (prefers-color-scheme: dark) { :root:not([data-theme]) }`), `src/base.css` (reset + base element styles, every visual value via `var(--token)`), `src/index.css` (`@import './tokens.css'; @import './base.css';`). Token set: color (`--color-bg/fg/primary` + semantic `--color-surface/muted/border/danger/success/warning/on-primary`), radius (`--radius-button` + `--radius-sm/md/lg`), spacing (`--space-1`…`--space-8`, 4px scale), typography (`--font-size-root/font-family/line-height`), shadow (`--shadow-sm/md/lg`), z-index (`--z-dropdown/sticky/modal/toast`). Dark overrides flip bg/fg/primary/surface/muted/border/danger/success/warning/on-primary/shadows. `pnpm --filter @starter/theme build` emits `dist/tokens.css` + `dist/base.css` (tsup `onSuccess` copy from 01.1). Gates green.
- `01/01.3` feat(theme): add theme context + `useTheme()` hook + tests — `src/theme-context.ts` (`ThemeContextValue` type, `ThemeContext` (`createContext<…|undefined>(undefined)`), `useTheme()` that throws `'useTheme must be used within a ThemeProvider'` when used outside a provider); `src/theme-context.test.tsx` (3 cases: throws outside provider, reads stub value, `setTheme` propagates — `console.error` silenced during the throw test). JSDoc on type/context/hook; `themes` `readonly string[]`; strict, no `any`. Context not exported from the barrel yet (01.6). `pnpm --filter @starter/theme test` → 3 passed. Gates green.
