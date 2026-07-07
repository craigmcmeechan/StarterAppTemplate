# Phase 00 — Bootstrap · Substep 00.4 — Root ESLint flat config + Prettier config

**Status:** not started
**Depends on:** 00.3
**Scope package:** root

## Goal

Add the root ESLint flat config (`eslint.config.mjs`) that composes `@starter/eslint-config`'s base preset and applies it across the repo, plus Prettier config (`.prettierrc`/`.prettierignore`) and root format scripts. After this substep, `pnpm lint` and `pnpm format:check` are runnable repo-wide.

## Files

- `eslint.config.mjs` — imports `@starter/eslint-config/base` (and per-folder overrides for `apps/*` and `packages/ui-*` using web/react-library, `apps/api` + `packages/database` using node); ignores `dist/`, `node_modules/`, `coverage/`, `storybook-static/`, `**/target/`, `.turbo/`.
- `.prettierrc` — Prettier options (e.g. `singleQuote: true`, `semi: true`, `printWidth: 100`, `trailingComma: "all"`).
- `.prettierignore` — `dist/`, `node_modules/`, `coverage/`, `pnpm-lock.yaml`, `**/target/`, `storybook-static/`, `docs/decisions/**` (optional).
- `package.json` — add devDeps `eslint`, `prettier`; scripts `lint` (`eslint .`), `format` (`prettier --write .`), `format:check` (`prettier --check .`); wire `turbo run lint` once 00.5 lands (here just use direct eslint for the root pass).

## Sub-agent prompt

```
You are adding the root ESLint flat config and Prettier config to a Turborepo + pnpm monorepo.

Read first:
- docs/repository-structure.md  (root config files)
- docs/tech-stack.md  (ESLint flat config, Prettier)
- packages/eslint-config/src/*.ts  (the presets you will compose)

Scope (do ONLY this):
1. Create eslint.config.mjs at the repo root: a flat config array that imports
   @starter/eslint-config/base and applies it, with per-glob overrides:
   - apps/web/**, apps/desktop/src/**, packages/ui-core/**, packages/ui-ribbon/** -> react-library
   - apps/api/**, packages/database/** -> node
   - packages/storybook/** -> web
   Ignores: dist, node_modules, coverage, storybook-static, **/target, .turbo, src-tauri/target.
2. Create .prettierrc (singleQuote, semi, printWidth 100, trailingComma all) and .prettierignore
   (dist, node_modules, coverage, pnpm-lock.yaml, **/target, storybook-static).
3. Add eslint + prettier devDeps to root package.json; add scripts lint/format/format:check
   (direct eslint/prettier for now; turbo wiring in 00.5).

Conventions:
- JSDoc not required for config. Keep flat config readable.

When done, run and report:
- pnpm install
- pnpm lint        (should pass; no source yet)
- pnpm format:check

Do NOT commit. Return a bullet diff summary and any deviation.
```

## Test plan

- `pnpm install` adds eslint + prettier.
- `pnpm lint` passes (no source to lint yet, or lints the existing docs/config without error).
- `pnpm format:check` passes (run `pnpm format` first to normalise, then `format:check`).
- `eslint.config.mjs` resolves `@starter/eslint-config` exports.

## Done criteria

- Root `eslint.config.mjs`, `.prettierrc`, `.prettierignore` exist.
- `pnpm lint` and `pnpm format:check` pass.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- ESLint can't resolve the `@starter/eslint-config` exports map shape — adjust exports or use a direct path and log.
- Linting the existing `docs/` markdown surfaces rules requiring an MDX/markdown plugin — scope ESLint to `*.{ts,tsx,js,mjs}` and log.
