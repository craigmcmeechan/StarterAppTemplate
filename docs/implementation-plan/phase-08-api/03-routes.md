# Phase 08 — api · Substep 08.3 — Scaffold `@starter/types` + implement `apps/api` routes

**Status:** not started
**Depends on:** 08.2
**Scope package:** `@starter/types` (`packages/types`) — and route implementation in `apps/api`

## Goal

Scaffold the `@starter/types` package: Zod DTOs for the sample `Item` resource (request bodies, response bodies, error shape) plus a shared `HealthResponse` schema, with inferred TypeScript types re-exported from the barrel. Then implement `apps/api` routes that use both `@starter/database` and `@starter/types`: a `GET /health` route and a sample CRUD resource (`GET /items`, `GET /items/:id`, `POST /items`, `PUT /items/:id`, `DELETE /items/:id`) with Zod-validated bodies via Hono's middleware/`zValidator` (or an equivalent validator). The web app will later consume these same DTOs over HTTP (Phase 07 wiring) — that client is out of scope here.

`@starter/types` is shared with `apps/web`; `@starter/database` remains web-only. No SQLite.

## Files

- `packages/types/package.json` — `name: "@starter/types"`, `private: true`, `version: "0.0.0"`, `type: "module"`; deps `zod`; devDeps `typescript`. `exports` map (`.` → barrel). Scripts `build`, `typecheck`.
- `packages/types/src/health.ts` — `healthResponseSchema` (Zod object `{ status: "ok" }`) + inferred `HealthResponse` type.
- `packages/types/src/item.ts` — `itemSchema` (the persisted `Item` shape), `createItemRequestSchema` (body `{ title: string }`), `updateItemRequestSchema` (body `{ title?: string }`), `itemResponseSchema`, `itemListResponseSchema` (`{ items: Item[] }`), `errorResponseSchema` (`{ error: string }`). Inferred types for each.
- `packages/types/src/index.ts` — barrel re-exporting all schemas + inferred types.
- `packages/types/tsconfig.json` — extends `@starter/tsconfig/node.json` (or a library base if the repo defines one — `node.json` is fine since these are pure schemas, no DOM); `outDir: "dist"`, `include: ["src"]`.
- `packages/types/eslint.config.mjs` — extends `@starter/eslint-config` `node` preset.
- `apps/api/package.json` — add `@starter/types: workspace:*` and `zod` (or `@hono/zod-validator`) to deps.
- `apps/api/src/routes/health.ts` — `GET /health` returning `HealthResponse` JSON.
- `apps/api/src/routes/items.ts` — CRUD routes for `Item` using `@starter/database` (`getDb()`) and `@starter/types` Zod schemas for request validation and response shaping. JSDoc on each handler.
- `apps/api/src/app.ts` — mount `/health` and `/items` routes; remove the 08.1 placeholder `GET /` (or keep it as a redirect to `/health` — keep it minimal).
- `apps/api/src/routes/health.test.ts` — unit test: `GET /health` returns `200` and a body matching `healthResponseSchema`.
- `apps/api/src/routes/items.test.ts` — unit tests for the CRUD handlers using Hono's `app.request()` and **stubbing** `@starter/database`'s `getDb()` (no real DB; integration tests are 08.5). Asserts validation rejects bad bodies (400) and that happy-path calls invoke the stubbed Prisma client with the expected args.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/types: Zod schemas for API DTOs + inferred types; consumed by apps/web and apps/api)
- docs/architecture.md  (apps/api ─► database, types; database ─► types; @starter/types shared with apps/web)
- docs/tech-stack.md  (Zod default schema validation; Hono default web framework)
- docs/decisions/0003-backend-node-api-with-database.md  (shared types keep client/server in sync)
- docs/implementation-plan/phase-08-api/03-routes.md  (this substep)

Scope (do ONLY this — no migrations, no seed, no integration tests against real Postgres):
1. Create packages/types/package.json: name "@starter/types", private true, version "0.0.0", type "module"; deps zod; devDeps typescript; scripts build (tsc), typecheck. exports map "." → "./dist/index.js" with types.
2. Create packages/types/src/health.ts: healthResponseSchema = z.object({ status: z.literal("ok") }); export inferred HealthResponse type. JSDoc.
3. Create packages/types/src/item.ts: define and export
   - itemSchema (id, title, createdAt, updatedAt — match the Prisma Item model from 08.2)
   - createItemRequestSchema = z.object({ title: z.string().min(1) })
   - updateItemRequestSchema = z.object({ title: z.string().min(1).optional() })
   - itemResponseSchema = itemSchema
   - itemListResponseSchema = z.object({ items: z.array(itemSchema) })
   - errorResponseSchema = z.object({ error: z.string() })
   - inferred TS types for each (Item, CreateItemRequest, UpdateItemRequest, ItemResponse, ItemListResponse, ErrorResponse).
   JSDoc on each exported schema/type.
4. Create packages/types/src/index.ts barrel re-exporting all schemas and inferred types.
5. Create packages/types/tsconfig.json extending @starter/tsconfig/node.json, outDir "dist", include ["src"].
6. Create packages/types/eslint.config.mjs extending @starter/eslint-config node preset.
7. Update apps/api/package.json: add "@starter/types": "workspace:*" and add zod (and @hono/zod-validator if you use it) to deps.
8. Create apps/api/src/routes/health.ts: export a Hono sub-app or a route function mounting GET /health returning c.json({ status: "ok" }) typed as HealthResponse. JSDoc.
9. Create apps/api/src/routes/items.ts: implement CRUD routes for Item:
   - GET    /items        → list all items (getDb().item.findMany()) → ItemListResponse
   - GET    /items/:id    → get one (findUnique) → 200 ItemResponse | 404 ErrorResponse
   - POST   /items        → validate body with createItemRequestSchema (use @hono/zod-validator or a manual c.req.json() + schema.parse in try/catch returning 400 ErrorResponse on failure); create (getDb().item.create()) → 201 ItemResponse
   - PUT    /items/:id    → validate body with updateItemRequestSchema; update (findUnique then update, or update and catch P2025) → 200 ItemResponse | 404 ErrorResponse
   - DELETE /items/:id    → delete (getDb().item.delete()) → 204 | 404 ErrorResponse
   JSDoc on every handler. Use the schemas from @starter/types for both validation and response shaping.
10. Update apps/api/src/app.ts: mount /health and /items routes. Keep the placeholder GET / from 08.1 only if it still makes sense as a root; otherwise remove it (preferred — /health is the new root probe).
11. Create apps/api/src/routes/health.test.ts: unit test using app.request("/health") asserting 200 and a body matching healthResponseSchema (parse with the schema to prove the contract).
12. Create apps/api/src/routes/items.test.ts: unit tests using app.request() against /items, STUBBING @starter/database's getDb() so NO real Postgres is needed. Use vitest's vi.mock to mock "@starter/database" with an in-memory fake prisma (an object with item.findMany/findUnique/create/update/delete returning canned data). Assert:
   - POST /items with empty body or missing title → 400 ErrorResponse
   - GET /items → 200 ItemListResponse
   - POST /items with valid body → 201 ItemResponse and the stubbed create was called with the right args
   - GET /items/:id not found → 404
   - DELETE /items/:id not found → 404
   Do NOT spin up Postgres here — that is 08.5.

Conventions:
- JSDoc on every exported schema, inferred type, route handler, and Hono sub-app.
- TypeScript strict; no `any` without justification. The vi.mock fake prisma may use a minimal typed shape (not full PrismaClient) — keep it to the methods the routes call.
- Use @hono/zod-validator for body validation if it builds cleanly under the workspace; otherwise do a manual `schema.safeParse(c.req.json())` and return 400 on `!success`. Either is acceptable — pick the one that typechecks cleanly.
- @starter/types must have NO React and NO Hono import — it is pure Zod + TypeScript so apps/web can consume it too.
- WEB backend only. No SQLite.

When done, run and report results for:
- pnpm install  (so @starter/types links into apps/api)
- pnpm -r typecheck
- pnpm vitest run  (for api and @starter/types)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm install` links `@starter/types` into `apps/api`.
- `pnpm -r typecheck` passes for `apps/api`, `@starter/database`, `@starter/types` (DTOs and inferred types resolve on both sides).
- `pnpm vitest run` for `api`:
  - `GET /health` → `200`, body matches `healthResponseSchema`.
  - `POST /items` with empty/invalid body → `400` `ErrorResponse`.
  - `GET /items` → `200` `ItemListResponse`.
  - `POST /items` valid → `201` `ItemResponse`, stubbed `create` called with parsed body.
  - `GET /items/:id` not found → `404`; `DELETE /items/:id` not found → `404`.
- `pnpm vitest run` for `@starter/types` — if you add any schema-level sanity tests (optional), they pass.
- `pnpm lint` and `pnpm format:check` green across the three workspaces.

## Done criteria

- `packages/types` exists with `src/{health,item,index}.ts`, `tsconfig.json`, `eslint.config.mjs`, `package.json`; all DTOs and inferred types exported.
- `@starter/types` has no React/Hono deps (pure Zod + TS).
- `apps/api` mounts `/health` and `/items` CRUD; bodies validated with `@starter/types` Zod schemas; responses shaped by the same schemas.
- Unit tests green with `getDb()` mocked — no real DB touched.
- `@starter/database` and `@starter/types` are both `workspace:*` deps of `apps/api`.
- No SQLite. No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- `@hono/zod-validator` does not build cleanly under the workspace's TS/Hono version — fall back to a manual `schema.safeParse` validation helper and log it.
- `@starter/types` needs to extend `@starter/tsconfig/react-library.json` instead of `node.json` (because apps/web will consume it and the base's `lib` matters) — switch the base and note it; the repo's `tsconfig` bases already include a `node.json` and `web.json`, pick the one that compiles cleanly for a pure-Zod package.
- The Prisma `Item` model from 08.2 differs from what's assumed here (field names/types) — align `itemSchema` to the actual model and log the field delta.
- vi.mock of `@starter/database` needs a different module-spec format under ESM (`vi.mock("@starter/database", async (importOriginal) => ...)`) — adopt it and log if it deviates from the plan's hint.
