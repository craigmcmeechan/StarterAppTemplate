# Phase 08 — api · Substep 08.1 — App scaffold

**Status:** not started
**Depends on:** 00.8
**Scope package:** `apps/api`

## Goal

Scaffold the `apps/api` workspace: a private Node package named `api` running Hono on Node (`@hono/node-server`), with `src/server.ts` (entrypoint that boots the listener) and `src/app.ts` (the composable Hono app, exported for tests), `src/env.ts` for validated environment, `tsconfig.json` extending `@starter/tsconfig/node.json`, and an eslint flat config using the `@starter/eslint-config` `node` preset. No routes, no database, no CRUD yet — just a bootable Hono app returning a placeholder root response plus the package manifest and dev/test tooling (`tsx` dev runner, `vitest`, `typescript`). This is the foundation every later 08.x substep extends.

This is the **web backend only** — the desktop target is Rust + SQLite (Phase 09). Do not introduce SQLite here.

## Files

- `apps/api/package.json` — `name: "api"`, `private: true`, `type: "module"`; scripts `dev` (tsx watch), `build`, `start`, `test`, `typecheck`; deps `hono`, `@hono/node-server`; devDeps `tsx`, `vitest`, `typescript`. (Workspace deps `@starter/database`, `@starter/types` are added in 08.2/08.3, not here.)
- `apps/api/tsconfig.json` — extends `@starter/tsconfig/node.json`; `outDir: "dist"`, `include: ["src"]`, `composite`/`references` as the repo's package-build convention requires.
- `apps/api/eslint.config.mjs` — flat config extending `@starter/eslint-config`'s `node` preset.
- `apps/api/src/app.ts` — exports `app` (a `new Hono()`); mounts a placeholder `GET /` returning `{ name: "api", status: "ok" }`. No business routes yet.
- `apps/api/src/server.ts` — imports `app` from `./app`, reads `env.ts`, calls `@hono/node-server` `serve({ fetch: app.fetch, port })`; logs the listen port.
- `apps/api/src/env.ts` — parses/validates `PORT` (default `3000`) with Zod (or a minimal manual parse if `@starter/types` isn't wired yet — keep it standalone here, no cross-workspace import yet).
- `apps/api/src/app.test.ts` — Vitest unit test asserting `GET /` returns `200` and the expected JSON body (uses Hono's in-memory `app.request()` — no real server needed).
- `apps/api/.env.example` — documents `PORT=3000` (and a comment that `DATABASE_URL` arrives in 08.2).
- `apps/api/.gitignore` (if the repo doesn't already cover it) — `dist/`, `node_modules/`, `.env`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (apps/api folder layout: src/index.ts as entrypoint; here we split into src/server.ts + src/app.ts for testability)
- docs/architecture.md  (apps/api is the web backend: Hono + Prisma + Postgres; desktop is separate — Rust + SQLite)
- docs/tech-stack.md  (Hono default web framework; Node 20 LTS)
- docs/decisions/0003-backend-node-api-with-database.md  (web-only scope; Hono over Fastify default)
- docs/implementation-plan/phase-08-api/01-app-scaffold.md  (this substep)

Scope (do ONLY this — no routes beyond the placeholder, no database, no @starter/database or @starter/types imports yet):
1. Create apps/api/package.json: name "api", private true, type "module", version "0.0.0".
   Scripts: "dev": "tsx watch src/server.ts", "build": "tsc -p tsconfig.json", "start": "node dist/server.js",
   "test": "vitest run", "typecheck": "tsc --noEmit -p tsconfig.json".
   deps: hono, @hono/node-server. devDeps: tsx, vitest, typescript.
   Do NOT add @starter/database or @starter/types yet (they arrive in 08.2/08.3).
2. Create apps/api/tsconfig.json extending @starter/tsconfig/node.json with outDir "dist", rootDir "src", include ["src"].
   Match whatever composite/references convention the other Node packages in the repo use (check packages/tsconfig and any existing apps/* package for parity). If unsure, keep it simple: no composite, just extends + outDir + include.
3. Create apps/api/eslint.config.mjs extending @starter/eslint-config's node preset (import the preset by the name documented in packages/eslint-config; if the preset export name is unclear, read packages/eslint-config/package.json exports and use the node entry).
4. Create apps/api/src/app.ts exporting `app` (a new Hono()). Add exactly one route: GET / returning { name: "api", status: "ok" }.
5. Create apps/api/src/env.ts: parse process.env.PORT (default 3000), coerce to number, export. Keep it dependency-free (no @starter/types import yet). Add JSDoc.
6. Create apps/api/src/server.ts: import { serve } from "@hono/node-server" and { app } from "./app", call serve({ fetch: app.fetch, port }) and log `API listening on :${port}`.
7. Create apps/api/src/app.test.ts: Vitest unit test using `await app.request("/")` asserting status 200 and body { name: "api", status: "ok" }.
8. Create apps/api/.env.example with PORT=3000 and a comment: # DATABASE_URL arrives in 08.2.

Conventions:
- JSDoc on all public functions, types, and exported consts (app, env loader, handlers).
- TypeScript strict; no `any` without justification.
- Hono handler signature: `c.get("/", (c) => c.json(...))` — TS-first, no `any`.
- This is the WEB backend only. Do not add SQLite, do not add Prisma, do not add @starter/database.
- Use ESM (`type: "module"`); imports use explicit extensions where the repo convention requires (check an existing app/package for the convention; Hono + tsx handle extensionless imports fine — match the repo).

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for api)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` — passes for `apps/api` (tsconfig resolves `@starter/tsconfig/node.json`).
- `pnpm vitest run` for `api` — asserts `GET /` returns `200` and `{ name: "api", status: "ok" }`.
- `pnpm lint` — no errors in `apps/api`.
- `pnpm format:check` — `apps/api` files formatted.
- `pnpm --filter api dev` boots without crashing on import (smoke; do not need to keep it running — exit cleanly after listen log appears, or just confirm `tsx src/server.ts` parses and logs).

## Done criteria

- `apps/api` workspace exists with `package.json`, `tsconfig.json`, `eslint.config.mjs`, `src/{app,server,env}.ts`, `src/app.test.ts`, `.env.example`.
- `app` is exported from `src/app.ts` and used by `src/server.ts`; the app is split so tests can call `app.request()` without binding a port.
- Unit test green; typecheck/lint/format green.
- No `@starter/database` or `@starter/types` dependency introduced yet (those land in 08.2/08.3).
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- The `@starter/eslint-config` `node` preset export name differs from the documented one — adjust the import to whatever `packages/eslint-config/package.json` exports and log it.
- `@hono/node-server` requires a Node version newer than the `.nvmrc` pins — fall back to a newer minor and flag, or pin a compatible `@hono/node-server` version.
- The repo's package-build convention requires `composite: true` + project references for `apps/*` — adopt that convention here and note it.
- ESM extensionless imports break under `tsx`/`tsc` — add explicit `.js` extensions in relative imports and log.
