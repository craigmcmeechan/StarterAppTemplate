# Phase 08 — api · Substep 08.5 — Integration tests against a real Postgres

**Status:** not started
**Depends on:** 08.4
**Scope package:** `apps/api`

## Goal

Add an integration test suite for `apps/api` that exercises `GET /health` and the `Item` CRUD round-trip against a **real, throwaway Postgres** spun up by `testcontainers` (default) or a local Docker Compose service (alternative). The suite applies the Prisma migration to the fresh database, seeds nothing (or seeds minimal data per test), and asserts the full HTTP → Hono → Prisma → Postgres → response cycle works end-to-end. This is the phase's confidence gate that the API genuinely talks to Postgres, not just to a mocked client.

**Environment prerequisite (also documented in the phase README):** integration tests need Docker running so `testcontainers` can start a Postgres container (or a local Docker Compose Postgres reachable at a known URL). If Docker/Postgres is unavailable in the execution environment, the suite **must** skip gracefully behind a `docker info` / vitest-project filter and log a `PLANVARIATIONS.md` entry — the unit tests from 08.3 and typecheck/lint/format remain required and are never skipped.

This is the web backend only. No SQLite.

## Files

- `apps/api/vitest.config.ts` (new or updated) — configures two vitest projects: a `unit` project (existing `*.test.ts` files, no DB) and an `integration` project (`**/*.integration.test.ts`), so `pnpm vitest run` runs both by default but the integration project can be filtered/skipped independently.
- `apps/api/src/integration/setup.ts` — a vitest `globalSetup` (or per-test `beforeAll`) that uses `testcontainers` to start a Postgres container, returns the `DATABASE_URL`, applies the Prisma migration (`prisma migrate deploy` against the container URL, using `@starter/database`'s migration folder), and tears the container down in `afterAll`. JSDoc.
- `apps/api/src/integration/health.integration.test.ts` — asserts `GET /health` returns `200` and a body matching `healthResponseSchema` against the real server (via `app.request()` — no need to bind a port; the integration is DB-backed, not network-backed).
- `apps/api/src/integration/items.integration.test.ts` — asserts the full CRUD round-trip:
  - `POST /items` valid → `201`, persisted row appears in `GET /items/:id` and `GET /items`.
  - `POST /items` invalid body → `400`.
  - `PUT /items/:id` valid → `200`, updated `title` reflected on subsequent `GET`.
  - `GET /items/:id` not found → `404`.
  - `DELETE /items/:id` → `204`, then `GET` → `404`.
    Each test cleans the `Item` table in `beforeEach` so tests are isolated. Uses `@starter/types` schemas to assert response shapes.
- `apps/api/package.json` — add devDeps `testcontainers` (and the postgre module path it uses, e.g. `@testcontainers/postgresql` if the testcontainers JS API requires it) and `@hono/zod-validator` if not already present; add script `"test:integration": "vitest run --project integration"` (or the vitest filter the config exposes).
- `apps/api/src/integration/docker-skip.ts` (helper, optional) — a small `dockerAvailable()` check (`docker info` via child_process) used by the setup to skip the integration project with a clear log line when Docker is missing.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/architecture.md  (apps/api ─► database; web backend only)
- docs/tech-stack.md  (Vitest; Postgres; testcontainers or local Docker for integration tests)
- docs/repository-structure.md  (apps/api layout)
- docs/decisions/0003-backend-node-api-with-database.md  (web-only scope; Prisma + Postgres)
- docs/implementation-plan/phase-08-api/05-integration-tests.md  (this substep)

Scope (do ONLY this — no new production routes, no build wiring):
1. Configure apps/api/vitest.config.ts with two projects:
   - "unit": include existing src/**/*.test.ts (exclude *.integration.test.ts), no DB.
   - "integration": include src/integration/**/*.integration.test.ts.
   Ensure `pnpm vitest run` runs both by default; `pnpm --filter api test:integration` runs only the integration project.
2. Create apps/api/src/integration/setup.ts:
   - Use `testcontainers` to start a Postgres container (pick the image the repo standardizes on, e.g. `postgres:16-alpine`; if unsure, use a recent stable `postgres:16`).
   - Expose the container's DATABASE_URL. Set it on process.env.DATABASE_URL before the app imports its env/db.
   - Apply the Prisma migration to the container: run `prisma migrate deploy` (programmatic via Prisma's `Migrate` API, or shell out to `pnpm --filter @starter/database exec prisma migrate deploy` with the container URL) using packages/database/prisma/migrations from 08.4.
   - Export a `getDatabaseUrl()` (or set env) the tests can read. Tear down the container in afterAll/globalTeardown.
   - Add a `dockerAvailable()` guard: if `docker info` fails, throw a skip sentinel that the vitest project catches, OR set a global that the integration tests `describe.skip` on. Log a clear line: "Skipping integration tests: Docker not available."
   - JSDoc on the setup functions.
3. Create apps/api/src/integration/health.integration.test.ts:
   - beforeAll runs setup (starts container, applies migration).
   - test: `await app.request("/health")` → 200, body matches healthResponseSchema.
4. Create apps/api/src/integration/items.integration.test.ts:
   - beforeAll: setup; beforeEach: truncate Item table (getDb().item.deleteMany()).
   - Tests (round-trip):
     a. POST /items { title: "First" } → 201, body is ItemResponse; GET /items → 200 ItemListResponse containing it; GET /items/:id → 200.
     b. POST /items {} or { title: "" } → 400 ErrorResponse (validation).
     c. PUT /items/:id { title: "Updated" } → 200; GET /items/:id → title is "Updated".
     d. GET /items/nonexistent → 404.
     e. DELETE /items/:id → 204; GET /items/:id → 404.
   - Use @starter/types schemas to assert response shapes (parse the body with the schema).
5. Update apps/api/package.json: add devDeps testcontainers (+ its postgres module if the API needs it), and script "test:integration": "vitest run --project integration" (or the filter matching your config).
6. Add a docker-skip helper (apps/api/src/integration/docker-skip.ts) if you choose the explicit-guard approach.

Conventions:
- JSDoc on setup helpers, dockerAvailable, and each test's describe/it where it adds clarity.
- Tests must be isolated: each test truncates (or rolls back) so order doesn't matter.
- Do NOT use the production seed in tests — they create their own data and clean up.
- Use the real `getDb()` from @starter/database (NOT mocked) in integration tests.
- TypeScript strict; no `any` without justification.
- WEB backend only. No SQLite. No Tauri.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (unit + integration — integration should run if Docker is available)
- pnpm --filter api test:integration  (explicit run; if Docker unavailable, confirm it skips cleanly and logs the skip)
- pnpm lint
- pnpm format:check

If Docker is NOT available in this environment: run `pnpm vitest run` for the unit project only, confirm the integration project skips with a clear log line, and explicitly report that the integration tests were not executed against a real Postgres. This is an EXPECTED variation — log it so the orchestrator can record a PLANVARIATION and the phase can still be considered green on unit tests + typecheck/lint/format.

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated (especially Docker-unavailable skip), say so explicitly.
```

## Test plan

- `pnpm -r typecheck` passes (integration setup + tests compile).
- `pnpm vitest run`:
  - **Unit project** (08.1/08.3 tests): green, unaffected.
  - **Integration project** (if Docker available): health + items round-trip tests green against a real throwaway Postgres.
  - **Integration project** (if Docker unavailable): skips cleanly with a clear log line; no failures, no hung container.
- `pnpm --filter api test:integration` runs only the integration project (or skips it).
- `pnpm lint` and `pnpm format:check` green.

## Done criteria

- `apps/api/vitest.config.ts` defines unit + integration projects.
- `src/integration/setup.ts` starts a testcontainers Postgres, applies the Prisma migration, sets `DATABASE_URL`, and tears down.
- `health.integration.test.ts` and `items.integration.test.ts` assert the round-trip against the real DB (or skip cleanly when Docker is missing).
- `package.json` has `testcontainers` devDep and `test:integration` script.
- If Docker was available: integration tests are green. If Docker was unavailable: integration suite skipped with a logged `PLANVARIATIONS.md` entry, and unit tests + typecheck/lint/format remain green.
- No SQLite. No production route changes.
- No deviation (tests ran green), OR a `PLANVARIATIONS.md` entry logged (Docker unavailable — expected variation path).

## Variation triggers

- **Docker/Postgres unavailable in the environment** — the expected and explicitly-allowed variation: gate the integration project behind `dockerAvailable()` / a vitest project filter, log a `PLANVARIATIONS.md` entry, and set the substep status to `varied`. The phase is green on unit tests + typecheck/lint/format. The orchestrator's review sub-agent should confirm 08.6 (build) does not depend on integration tests having run.
- `testcontainers` JS API requires a specific submodule (`testcontainers/postgresql` vs the unified `testcontainers` export) — use whichever the installed version documents and log it.
- The Prisma migration can't be applied via `prisma migrate deploy` programmatically — shell out to the `prisma` CLI from `@starter/database` with the container URL and log it.
- The vitest `project` filter syntax differs by vitest version — use whatever the repo's vitest version supports (`projects` array with `test`+`include`, or `--project` flag) and log it.
- A local Docker Compose Postgres is preferred over testcontainers (e.g. CI already provides one) — wire `DATABASE_URL` from a known env var instead of starting a container, and log the swap.
