# Phase 08 — `apps/api` (Node web backend)

**Goal:** Scaffold the **web-only** Node HTTP API that serves `apps/web` — a Hono service running on Node, persisting to Postgres through Prisma (`@starter/database`), with request/response contracts shared with the web app via Zod DTOs (`@starter/types`), and integration tests exercising the routes against a real Postgres instance. This phase is the first consumer of the `@starter/database` and `@starter/types` packages, so those packages are scaffolded here as explicit substeps.

**Depends on:** Phase 00 bootstrap (00.8 — workspace tooling, tsconfig `node.json` base, eslint `node` preset must exist). `@starter/database` and `@starter/types` are created inside this phase (08.2 and 08.3) — they are internal dependencies of the phase, not prerequisites from earlier phases.

**Scope packages:** `apps/api`, `@starter/database` (`packages/database`), `@starter/types` (`packages/types`).

> **Environment prerequisite:** Integration tests in 08.5 require a running Postgres reachable from the test process. The default strategy is a throwaway Postgres spun up via `testcontainers`; a local Docker Compose service is an acceptable alternative. If Docker/Postgres is unavailable in the execution environment, 08.5 falls back to skipping the integration suite behind a `docker info` / vitest-project filter and logs a `PLANVARIATIONS.md` entry — see 08.5's Variation triggers. Unit tests and typecheck/lint/format are never skipped.

## Substeps

| Substep                                | Title                                                                                              | Status      |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------- |
| [08.1](./01-app-scaffold.md)           | App scaffold — `apps/api` (Hono on Node, tsconfig/eslint, `src/server.ts` + `src/app.ts`)          | not started |
| [08.2](./02-database-integration.md)   | Scaffold `@starter/database` (Prisma schema + generated client) and wire `apps/api` to it          | not started |
| [08.3](./03-routes.md)                 | Scaffold `@starter/types` (Zod DTOs) and implement `apps/api` routes (`GET /health` + sample CRUD) | not started |
| [08.4](./04-prisma-migrations-seed.md) | Prisma migrations (`prisma migrate dev`) + `prisma/seed.ts` + `db seed` wiring                     | not started |
| [08.5](./05-integration-tests.md)      | Integration tests against a real Postgres (testcontainers or local Docker)                         | not started |
| [08.6](./06-build.md)                  | `pnpm --filter api build` (tsc → `dist/`) + `start` + turbo `api:build`/`api:dev` wiring           | not started |

## Phase test plan (run after 08.6)

- `pnpm install` succeeds; the workspace graph resolves `apps/api` → `@starter/database`, `@starter/types` with no missing-peer errors.
- `pnpm --filter api build` produces `apps/api/dist/` (and the `@starter/database` / `@starter/types` builds, if those packages declare a build step).
- `pnpm -r typecheck` passes across `apps/api`, `@starter/database`, `@starter/types`.
- `pnpm vitest run` for `api` (and `@starter/database`, `@starter/types`) — unit tests pass.
- Integration tests pass against a real Postgres (requires Docker/testcontainers running; see prerequisite above). If Docker is unavailable, the integration suite is skipped per 08.5's variation path and the phase is considered green on unit tests + typecheck/lint/format only.
- `pnpm lint` and `pnpm format:check` are green across the three workspaces.
- `pnpm --filter api start` boots the server and `GET /health` returns `200` (smoke check, when Postgres is available).

## Notes

- This phase is the **web backend only**. The desktop app uses Rust + SQLite (Tauri SQL plugin / sqlx) and is implemented in Phase 09 — do not introduce SQLite here, and do not let `@starter/database` acquire any desktop consumer.
- `@starter/database` is web-only by contract (ADR 0003); `apps/desktop` must not import it.
- The default stack is **Hono + Prisma + Postgres + Zod** (per ADR 0003 and `docs/tech-stack.md`). Fastify, Drizzle, or MySQL are documented alternatives — switching is a variation and must be logged in `PLANVARIATIONS.md`.
