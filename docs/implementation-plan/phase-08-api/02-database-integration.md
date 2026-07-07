# Phase 08 — api · Substep 08.2 — Scaffold `@starter/database` + wire `apps/api`

**Status:** not started
**Depends on:** 08.1
**Scope package:** `@starter/database` (`packages/database`) — and a wiring change in `apps/api`

## Goal

Scaffold the `@starter/database` package: a Prisma `schema.prisma` with a single sample model, the generated `@prisma/client`, and a typed client accessor exported from `src/index.ts`. Then wire `apps/api` to consume it — add `@starter/database` as a `workspace:*` dependency, add `DATABASE_URL` to `apps/api/src/env.ts` and `.env.example`, and expose a small helper that lets a Hono handler access the Prisma client. No routes/business logic yet (08.3), no migrations yet (08.4) — just the schema, the generated client, and the wiring.

`@starter/database` is **web-only** by contract (ADR 0003): `apps/desktop` must not import it. Do not introduce SQLite here.

## Files

- `packages/database/package.json` — `name: "@starter/database"`, `private: true`, `version: "0.0.0"`, `type: "module"`; `prisma` config pointing at `prisma/schema.prisma`; deps `@prisma/client`; devDeps `prisma`, `typescript`. Scripts: `db:generate` (`prisma generate`), `build` (tsc to `dist/`), `typecheck`. `exports` map exposing `./client` (or `.`) → the typed Prisma client accessor.
- `packages/database/prisma/schema.prisma` — `generator client` (`provider = "prisma-client-js"`, output to a generated location the package exports), `datasource db` (`provider = "postgresql"`, `url = env("DATABASE_URL")`), and one sample model (e.g. `model Item { id String @id @default(cuid()) title String createdAt DateTime @default(now()) updatedAt DateTime @updatedAt }` — concrete sample, picked so 08.3/08.4/08.5 can exercise it).
- `packages/database/src/client.ts` — exports a `getDb()` (or a singleton `prisma`) accessor returning a `PrismaClient`; JSDoc. Singleton guarded against multiple instances in dev (HMR/`tsx watch`).
- `packages/database/src/index.ts` — barrel re-exporting `getDb`, the generated `PrismaClient` type, and any helper types.
- `packages/database/tsconfig.json` — extends `@starter/tsconfig/node.json`; `outDir: "dist"`, `include: ["src"]`.
- `packages/database/eslint.config.mjs` — extends `@starter/eslint-config` `node` preset.
- `apps/api/package.json` — add `"@starter/database": "workspace:*"` to deps.
- `apps/api/src/env.ts` — extend to validate `DATABASE_URL` (string URL, non-empty) alongside `PORT`.
- `apps/api/.env.example` — add `DATABASE_URL="postgresql://user:password@localhost:5432/starter?schema=public"`.
- `apps/api/src/lib/db.ts` (new) — thin wrapper re-exporting `getDb()` from `@starter/database`, so handlers import from `../lib/db` and the package boundary is explicit. JSDoc.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/database: prisma/schema.prisma, migrations, src/index.ts PrismaClient + helpers; consumed by apps/api only)
- docs/architecture.md  (apps/api ─► database; database ─► types; @starter/database is web-only)
- docs/tech-stack.md  (Prisma default ORM; Postgres default DB)
- docs/decisions/0003-backend-node-api-with-database.md  (web-only scope; Prisma + Postgres)
- docs/implementation-plan/phase-08-api/02-database-integration.md  (this substep)

Scope (do ONLY this — no routes, no migrations, no seed, no @starter/types yet):
1. Create packages/database/package.json:
   - name "@starter/database", private true, version "0.0.0", type "module".
   - "prisma": { "schema": "prisma/schema.prisma" }.
   - deps: @prisma/client. devDeps: prisma, typescript.
   - scripts: "db:generate": "prisma generate", "build": "tsc -p tsconfig.json", "typecheck": "tsc --noEmit -p tsconfig.json".
   - "exports": { ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" } } (match the repo's package-build convention if it differs — check an existing packages/* package).
2. Create packages/database/prisma/schema.prisma:
   - generator client { provider = "prisma-client-js" }
   - datasource db { provider = "postgresql"; url = env("DATABASE_URL") }
   - One sample model: `model Item { id String @id @default(cuid()) title String createdAt DateTime @default(now()) updatedAt DateTime @updatedAt }`. Keep it minimal — 08.3/08.4/08.5 build on it.
3. Create packages/database/src/client.ts:
   - import { PrismaClient } from "@prisma/client"
   - export a singleton accessor `getDb(): PrismaClient` guarded against duplicate instances on HMR/tsx watch (the standard `globalThis.__db` pattern). JSDoc on the function.
4. Create packages/database/src/index.ts barrel re-exporting `getDb`, the `PrismaClient` type, and `Item` type (re-exported from @prisma/client via the generated client).
5. Create packages/database/tsconfig.json extending @starter/tsconfig/node.json, outDir "dist", include ["src"].
6. Create packages/database/eslint.config.mjs extending @starter/eslint-config node preset.
7. Run `pnpm install` so the new workspace is linked and @prisma/client is installable, then `pnpm --filter @starter/database exec prisma generate` so the client is generated. (If prisma generate needs a DATABASE_URL just for the generator, note it — generate itself should not require a live DB, only the env var shape.)
8. Update apps/api/package.json: add "@starter/database": "workspace:*" to deps.
9. Update apps/api/src/env.ts: validate DATABASE_URL as a non-empty string URL alongside PORT. Use Zod if available via a tiny inline schema, or a minimal manual parse — do NOT import @starter/types yet (it lands in 08.3).
10. Update apps/api/.env.example: add DATABASE_URL="postgresql://user:password@localhost:5432/starter?schema=public".
11. Create apps/api/src/lib/db.ts: re-export getDb from "@starter/database" (and the PrismaClient type) so handlers import from ../lib/db. JSDoc.

Conventions:
- JSDoc on all public functions and exported types (getDb, the env loader, the lib/db re-exports).
- TypeScript strict; no `any` without justification.
- @starter/database is WEB-ONLY. Do not add SQLite. Do not add @starter/types as a dep yet (it lands in 08.3) — though the architecture says database ─► types, defer that edge to 08.3 to keep substeps independent.
- Keep the sample model minimal and concrete (Item) so downstream substeps can use it.

When done, run and report results for:
- pnpm install  (so workspaces link)
- pnpm --filter @starter/database db:generate  (prisma generate succeeds; client is generated)
- pnpm -r typecheck
- pnpm vitest run  (for api and @starter/database — no new tests strictly required here, but ensure existing 08.1 tests still pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION. In particular, flag if `prisma generate` could not run (e.g. network/CLI issue) — the orchestrator needs to know whether the generated client exists before committing.
```

## Test plan

- `pnpm install` succeeds; `@starter/database` is linked into `apps/api/node_modules`.
- `pnpm --filter @starter/database db:generate` runs `prisma generate` and produces the generated client (the path it outputs to must match what `packages/database/src/client.ts` imports — confirm the import resolves under typecheck).
- `pnpm -r typecheck` passes for `apps/api` and `@starter/database` (the `PrismaClient` import resolves; `getDb` is typed).
- `pnpm vitest run` for `api` — the 08.1 placeholder test still passes (no regression from the env.ts change).
- `pnpm lint` and `pnpm format:check` green for both workspaces.

## Done criteria

- `packages/database` exists with `schema.prisma`, generated `@prisma/client`, `src/{client,index}.ts`, `tsconfig.json`, `eslint.config.mjs`, `package.json`.
- `getDb()` is exported and typed; the singleton guard is present.
- `apps/api` declares `@starter/database: workspace:*`, `env.ts` validates `DATABASE_URL`, `.env.example` documents it, and `src/lib/db.ts` re-exports the accessor.
- `prisma generate` ran successfully and the generated client is present (commit the generated client only if the repo's gitignore/prisma convention expects it; otherwise ensure `db:generate` is part of the build/install flow — note the choice).
- No `@starter/types` import added yet. No SQLite.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- `prisma generate` cannot run in the environment (no network to fetch the Prisma query engine binary) — fall back to committing the generated client or to a `postinstall` hook and log it; the orchestrator must know the generated client exists before 08.3.
- The Prisma client output path needs an explicit `output` in the generator block to be importable from `packages/database/src` after `tsc` emits to `dist/` — set `output = "../src/generated/client"` (or similar) and adjust the import; log it.
- `@starter/database` needs `@starter/types` as a dep to compile (e.g. for a shared DTO) — defer that edge to 08.3 and keep this substep dep-free on `types`; if compilation fails without it, add it now and log a variation.
- Zod is not yet available in `apps/api` (it arrives with `@starter/types` in 08.3) — `env.ts` may do a minimal manual parse here; that's expected, not a deviation.
