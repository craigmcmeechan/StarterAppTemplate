# Phase 00 — Bootstrap · Substep 00.5 — `turbo.json` + root `tsconfig.json` references

**Status:** not started
**Depends on:** 00.2
**Scope package:** root

## Goal

Add `turbo.json` (the task pipeline) and the root `tsconfig.json` (references the config bases for editor-wide typechecking), and add `turbo` + `typescript` as root devDependencies. Wire the root scripts (from 00.1) to `turbo run …`.

## Files

- `turbo.json` — `$schema`, `tasks`: `build` (`dependsOn: ^build`, `outputs: dist/**, .next/**, storybook-static/**`), `dev` (long-running, `cache: false`, `persistent: true`), `lint`, `test`, `typecheck`, `storybook` (`persistent: true`, `cache: false`), `build-storybook` (`outputs: storybook-static/**`), `desktop:dev` (`persistent`, `cache: false`), `desktop:build` (`outputs: **/target/**`, `cache: false` initially). Global `globalDependencies` for env/lockfile.
- `tsconfig.json` (root) — extends `@starter/tsconfig/base.json`, `references` to package tsconfigs as they appear (start empty / with `packages/tsconfig`, `packages/eslint-config`).
- `package.json` — add devDeps `turbo` (latest v2), `typescript` (5.x); switch root scripts to `turbo run …` (`dev`, `build`, `lint`, `test`, `typecheck`).

## Sub-agent prompt

```
You are adding Turborepo and root TypeScript references to a pnpm monorepo.

Read first:
- docs/architecture.md  (Turborepo section: tasks, caching)
- docs/repository-structure.md  (turbo.json + root tsconfig)

Scope (do ONLY this):
1. Add turbo + typescript as root devDependencies (turbo v2, typescript ^5).
2. Create turbo.json with the tasks listed in Files. dev/storybook/desktop:dev are persistent, not cached.
   build depends on ^build. desktop:build outputs **/target/**.
3. Create root tsconfig.json extending @starter/tsconfig/base.json, with references to
   packages/tsconfig and packages/eslint-config (and an empty references array for not-yet packages).
4. Switch root scripts to `turbo run <task>` for dev/build/lint/test/typecheck.

Conventions:
- No JSDoc for config. Keep turbo.json minimal and documented inline where non-obvious.

When done, run and report:
- pnpm install
- pnpm exec turbo --version
- pnpm -r typecheck  (turbo dry run, should pass with only config packages)

Do NOT commit. Return a bullet diff summary and any deviation.
```

## Test plan

- `pnpm install` adds `turbo` + `typescript`.
- `pnpm exec turbo --version` prints a v2 version.
- `pnpm -r typecheck` runs via Turbo and passes (config packages only).
- `turbo.json` validates against its `$schema` (`turbo run build --dry=json` does not error on config).

## Done criteria

- `turbo.json` + root `tsconfig.json` exist with the documented tasks/references.
- `turbo` runs; `pnpm -r typecheck` passes.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- Turbo v2 task schema differs from the documented keys (`dependsOn` vs `dependencies`) — use the current schema and log.
- A task name collides with a package script name unexpectedly — rename and log.
