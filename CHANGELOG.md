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
