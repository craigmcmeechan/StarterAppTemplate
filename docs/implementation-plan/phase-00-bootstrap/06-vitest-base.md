# Phase 00 — Bootstrap · Substep 00.6 — Vitest base config + sanity test

**Status:** not started
**Depends on:** 00.5
**Scope package:** root

## Goal

Add Vitest as the unit/integration test runner with a root base config, a sanity test proving the runner works, and `test`/`test:watch` scripts wired through Turbo. Later packages add their own `vitest.config.ts` extending this base.

## Files

- `vitest.config.ts` (root) — `test.environment: 'jsdom'` (for React component tests later), `coverage` provider `v8`, `globals: true`, include `**/*.test.{ts,tsx}`, exclude `node_modules`, `dist`, `**/target`, `storybook-static`.
- `vitest.workspace.ts` — Vitest workspace projects mapping `packages/*` and `apps/*` so `pnpm test` runs across workspaces.
- `sanity.test.ts` (at root or a `__tests__/` folder) — a trivial `expect(1+1).toBe(2)` to prove the runner.
- `package.json` — add devDeps `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`; scripts `test` (`turbo run test`), `test:watch` (`vitest`).

## Sub-agent prompt

```
You are adding the Vitest test runner base config to a Turborepo + pnpm monorepo.

Read first:
- docs/tech-stack.md  (Vitest, Testing Library)
- docs/repository-structure.md  (root config files)

Scope (do ONLY this):
1. Add devDeps: vitest, @vitest/coverage-v8, jsdom, @testing-library/react, @testing-library/jest-dom.
2. Create vitest.config.ts (root): environment jsdom, coverage v8, globals true, include **/*.test.{ts,tsx},
   exclude node_modules/dist/**/target/storybook-static.
3. Create vitest.workspace.ts mapping packages/* and apps/* as projects.
4. Add a sanity test (sanity.test.ts): expect(1+1).toBe(2).
5. Add scripts: test -> `turbo run test`, test:watch -> `vitest`.

Conventions:
- JSDoc not required for config. Sanity test can be plain.

When done, run and report:
- pnpm install
- pnpm test   (sanity test passes)

Do NOT commit. Return a bullet diff summary and any deviation.
```

## Test plan

- `pnpm install` adds Vitest ecosystem.
- `pnpm test` runs the sanity test and passes (exit 0).
- `pnpm exec vitest run --coverage` does not error (coverage provider present).

## Done criteria

- Root `vitest.config.ts`, `vitest.workspace.ts`, sanity test exist.
- `pnpm test` is green.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- `jsdom` environment conflicts with Node-only tests later — add per-project environment overrides and log.
- Vitest workspace glob format changes between versions — adjust and log.
