# Phase 00 — Bootstrap · Substep 00.3 — `@starter/eslint-config` package

**Status:** not started
**Depends on:** 00.1, 00.2
**Scope package:** `@starter/eslint-config`

## Goal

Create `@starter/eslint-config` holding shared **ESLint flat-config** presets consumed by every workspace: `base` (TypeScript + Prettier integration), `web` (Vite/React), `node` (`apps/api`, `packages/database`), `react-library` (UI packages). Flat config (ESLint 9) only — no legacy `.eslintrc`.

## Files

- `packages/eslint-config/package.json` — `name: "@starter/eslint-config"`, `private`, `main`/`exports` for each preset, devDeps: `eslint`, `typescript-eslint`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-config-prettier`, `eslint-plugin-jsx-a11y`.
- `packages/eslint-config/src/base.ts` — flat config: TS parser, `typescript-eslint` recommended, Prettier disable (`eslint-config-prettier`), base rules.
- `packages/eslint-config/src/web.ts` — extends base; React + hooks + refresh + a11y; browser globals.
- `packages/eslint-config/src/node.ts` — extends base; Node globals; Node-specific rules.
- `packages/eslint-config/src/react-library.ts` — extends web; allows `devDependencies` for tooling; build-friendly rules.
- `packages/eslint-config/src/index.ts` — barrel re-exporting presets.
- `packages/eslint-config/tsconfig.json` — extends `@starter/tsconfig/node.json`.
- `packages/eslint-config/package.json` build script (`tsup` or `tsc -p`) emitting to `dist/`.

## Sub-agent prompt

```
You are creating the shared ESLint flat-config package for a Turborepo + pnpm monorepo.

Read first:
- docs/repository-structure.md  (packages/eslint-config section)
- docs/tech-stack.md  (ESLint flat config, Prettier)

Scope (do ONLY this):
1. Create packages/eslint-config with package.json (name "@starter/eslint-config", private, exports
   "./base" "./web" "./node" "./react-library" "./index" -> dist). devDeps as listed in Files.
2. Author src/base.ts, src/web.ts, src/node.ts, src/react-library.ts, src/index.ts as flat configs
   (export default [...]). base includes typescript-eslint recommended + eslint-config-prettier.
   web adds react/hooks/refresh/a11y. node adds node globals. react-library extends web with build rules.
3. tsconfig.json extends @starter/tsconfig/node.json. Add a build script (tsup or tsc) emitting dist/.

Conventions:
- JSDoc on exported preset functions/modules where meaningful. Flat config array style.

When done, run and report:
- pnpm install
- pnpm --filter @starter/eslint-config build
- pnpm --filter @starter/eslint-config typecheck

Do NOT commit. Return a bullet diff summary and any deviation.
```

## Test plan

- `pnpm install` resolves ESLint ecosystem deps.
- `pnpm --filter @starter/eslint-config build` emits `dist/`.
- `pnpm --filter @starter/eslint-config typecheck` passes.
- Each preset imports cleanly: `node -e "require('./packages/eslint-config/dist/base.js')"`.

## Done criteria

- Package builds to `dist/`; presets export flat-config arrays.
- typecheck + build green.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- A required ESLint plugin's flat-config adapter is unavailable — use the legacy shim or an alternative and log.
- `typescript-eslint` version requires ESLint 9.x specifics that change the preset shape.
