# Phase 08 — api · Substep 08.6 — Build (`dist/`) + start + turbo wiring

**Status:** not started
**Depends on:** 08.5
**Scope package:** `apps/api`

## Goal

Make `apps/api` buildable and runnable in production mode: `pnpm --filter api build` emits `dist/` (compiled TS via `tsc`), `pnpm --filter api start` boots the compiled server, and the `api:build` / `api:dev` tasks are wired into the root `turbo.json` pipeline so `turbo run build`/`dev` include the API alongside the other workspaces. Also ensure `@starter/database` and `@starter/types` builds run before `apps/api`'s build (Turbo's `^build` dependency) so the generated Prisma client and DTO types are present. This is the phase's final deliverable — a built, bootable web backend.

No SQLite. This substep does not change routes, tests, or the Prisma schema.

## Files

- `apps/api/package.json` — confirm/finalize scripts: `build` (`tsc -p tsconfig.json`), `start` (`node dist/server.js`), `dev` (`tsx watch src/server.ts`), `test`, `typecheck`. Ensure `@starter/database` and `@starter/types` are `workspace:*` deps so Turbo's `^build` resolves them.
- `apps/api/tsconfig.json` — confirm `outDir: "dist"`, `rootDir: "src"`, and that the build emits `dist/server.js` + `dist/app.js` + `dist/routes/*.js` + `dist/lib/*.js` with `.d.ts` files (declare `declaration: true` if the repo's Node base doesn't already). Confirm `composite`/references match the repo convention.
- `turbo.json` (root) — add/confirm `api:build` and `api:dev` entries (or extend the existing `build`/`dev` tasks so they cover `apps/api`). Ensure `build` depends on `^build` (so `@starter/database` and `@starter/types` build first) and that `dev` is long-running and not cached.
- `packages/database/package.json` — confirm `build` script (`tsc -p tsconfig.json` → `dist/`) and `exports` map pointing at `dist/`, so `apps/api`'s build can resolve the typed client. (If 08.2 already did this, just confirm.)
- `packages/types/package.json` — confirm `build` script and `exports` map pointing at `dist/`. (08.3 did this; confirm.)
- `apps/api/README.md` (optional, short) — one-paragraph note: how to run dev, build, start, and run tests; the `DATABASE_URL` env requirement; that this is the web backend only.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (apps/api: src/server.ts entrypoint, tsconfig extends node.json, eslint node)
- docs/architecture.md  (turbo.json pipeline; apps/api ─► database, types; dev runs apps/web, apps/api, apps/desktop together)
- docs/tech-stack.md  (Node 20 LTS; Hono; Prisma; Postgres)
- docs/decisions/0003-backend-node-api-with-database.md  (web-only)
- docs/implementation-plan/phase-08-api/06-build.md  (this substep)

Scope (do ONLY this — no route/schema/test changes):
1. Confirm apps/api/package.json scripts: "build": "tsc -p tsconfig.json", "start": "node dist/server.js", "dev": "tsx watch src/server.ts", "test": "vitest run", "typecheck": "tsc --noEmit -p tsconfig.json". Ensure @starter/database and @starter/types are workspace:* deps.
2. Confirm apps/api/tsconfig.json: outDir "dist", rootDir "src", include ["src"], declaration true (so dist/*.d.ts are emitted for any consumers). Match the repo's composite/references convention for apps/* packages — check an existing app/package for parity.
3. Run `pnpm --filter @starter/database build` and `pnpm --filter @starter/types build` — confirm each emits dist/ with the expected .js + .d.ts. If either package's build is misconfigured (exports not pointing at dist, missing declaration), fix it minimally and note it.
4. Run `pnpm --filter api build` — confirm apps/api/dist/ is produced and contains server.js, app.js, routes/*.js, lib/*.js, env.js, and matching .d.ts files. Confirm `pnpm --filter api start` boots (it will fail at runtime if DATABASE_URL is unset — that's expected; confirm it at least starts, logs the listen line, and only fails when it tries to open a DB connection, OR set a dummy DATABASE_URL for the smoke check). Do NOT leave a real Postgres dependency for this smoke — the goal is "build emits and start begins".
5. Wire turbo.json: ensure the `build` task includes apps/api (via the workspace glob, not an explicit path) and depends on `^build` so @starter/database and @starter/types build first. Ensure `dev` includes apps/api's dev script and is not cached. If the repo's turbo.json uses named tasks like `api:build`/`api:dev`, add those; otherwise confirm the generic `build`/`dev` cover apps/api. Match whatever convention phase-00's turbo.json established.
6. Run `pnpm build` at the root (or `turbo run build`) and confirm apps/api is in the task graph and builds after its deps. Run `pnpm -r typecheck`, `pnpm lint`, `pnpm format:check` to confirm no regressions.
7. Do NOT change any route handler, the Prisma schema, the migration, the seed, or any test.

Conventions:
- JSDoc on any new helper (likely none here — this is wiring). Don't strip existing JSDoc.
- TypeScript strict; no `any`.
- WEB backend only. No SQLite. No Tauri wiring here (Tauri is Phase 09).

When done, run and report results for:
- pnpm --filter @starter/database build
- pnpm --filter @starter/types build
- pnpm --filter api build  (confirm dist/ contents)
- pnpm --filter api start  (smoke — confirm it boots; OK if it exits on missing DATABASE_URL, but report the exit reason)
- pnpm build  (root / turbo run build — confirm apps/api in graph)
- pnpm -r typecheck
- pnpm vitest run  (unit + integration per 08.5; integration may skip if Docker unavailable)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed — likely only turbo.json and possibly minor package.json/tsconfig confirmations), test results, the dist/ contents listing, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/database build` emits `packages/database/dist/` with `.js` + `.d.ts`.
- `pnpm --filter @starter/types build` emits `packages/types/dist/` with `.js` + `.d.ts`.
- `pnpm --filter api build` emits `apps/api/dist/server.js` (+ `app.js`, `routes/*.js`, `lib/*.js`, `env.js`, `.d.ts` files).
- `pnpm --filter api start` boots and logs the listen line; if `DATABASE_URL` is unset it should still start and only fail when a DB-touching route is hit (acceptable for the smoke check). Report the actual behavior.
- `pnpm build` (root) includes `apps/api` in the Turbo task graph and builds it after `@starter/database` and `@starter/types`.
- `pnpm -r typecheck`, `pnpm lint`, `pnpm format:check` green.
- `pnpm vitest run` — 08.1/08.3 unit tests green; 08.5 integration tests green (or skipped per the Docker-unavailable variation).

## Done criteria

- `apps/api/dist/` is produced by `tsc` with the expected JS + `.d.ts` files.
- `pnpm --filter api start` begins booting from `dist/server.js` (DB connection failure on a missing `DATABASE_URL` is acceptable and reported, not a blocker).
- `turbo.json` wires `apps/api` into `build` (with `^build`) and `dev` (long-running, not cached); `@starter/database` and `@starter/types` builds run before `apps/api`'s.
- `pnpm build` (root) builds the API after its deps; no regressions in typecheck/lint/format/tests.
- No route/schema/migration/test changes.
- No SQLite. No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- The repo's `turbo.json` convention uses `dependsOn: ["^build"]` at the task level (not per-workspace `api:build` entries) — adopt the repo's existing convention rather than introducing named `api:*` tasks and log it.
- `@starter/database`'s generated Prisma client isn't emitted by `tsc` into `dist/` (the generator outputs to `src/generated/` and `tsc` copies it, or the exports map needs to point at the generated location rather than `dist/`) — adjust the exports map so `apps/api`'s build resolves it and log the resolution.
- `pnpm --filter api start` fails before logging the listen line because `env.ts` throws on a missing `DATABASE_URL` — relax the env validation so the server can boot and only DB-touching routes fail, OR document that `DATABASE_URL` is required to start and log it. Either is acceptable; pick the one that gives the cleanest production startup story.
- `declaration: true` isn't part of `@starter/tsconfig/node.json` and the repo doesn't emit `.d.ts` for apps — don't force it; only ensure `apps/api`'s build emits runnable JS. Log it.
