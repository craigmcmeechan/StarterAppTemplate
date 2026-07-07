# Phase 07 — web · Substep 07.4 — Typed API client

**Status:** not started
**Depends on:** 07.1, and the `@starter/types` package (Phase 08.3)
**Scope package:** `apps/web`

## Goal

Create a typed API client lib in `apps/web/src/api/` that talks to `apps/api` over HTTP. The client is a thin `fetch` wrapper exposing typed methods (e.g. `getHealth()`, `getSomething(id)`) whose request/response shapes come from `@starter/types` DTOs. Config comes from `VITE_API_URL` via `import.meta.env`, with an `.env.example` documenting the variable. **Cross-phase dependency:** `@starter/types` ships in Phase 08.3, which may land after Phase 07. If it hasn't shipped yet, the implementer **must** stub the DTOs locally (`apps/web/src/api/types.ts`) and log a `PLANVARIATIONS.md` entry, then switch to the real package once Phase 08 lands.

## Files

- `apps/web/package.json` — add workspace dep `@starter/types` (`workspace:*`) **if** Phase 08 has landed; otherwise do NOT add it and use the local stub (see Variation triggers).
- `apps/web/src/api/client.ts` — `createApiClient({ baseUrl })` returning a typed client with `fetch`-backed methods. JSDoc on the factory and each method. Reads `baseUrl` from the caller (the caller passes `import.meta.env.VITE_API_URL`).
- `apps/web/src/api/types.ts` — **only if `@starter/types` is unavailable**: local stub re-exporting minimal DTO types matching the shape `apps/api` will use. Mark the file with a `// PLANVARIATION: stub until Phase 08.3 lands` header. Once Phase 08 ships, this file is deleted and imports switch to `@starter/types`.
- `apps/web/src/api/index.ts` — barrel: `export { createApiClient }` and re-export the DTO types used.
- `apps/web/src/api/client.test.ts` — Vitest test using `vi.spyOn(globalThis, 'fetch')` (or `msw`) asserting a typed method issues the correct request and returns the typed response.
- `apps/web/.env.example` — `VITE_API_URL=http://localhost:3000` (or whatever port `apps/api` documents).
- `apps/web/.env` — local-only; do NOT commit (ensure `.gitignore` already covers it; if not, note it).

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/architecture.md  (apps/web ──HTTP──► apps/api, typed via @starter/types)
- docs/repository-structure.md  (apps/web/src/lib/ — API client wrappers, typed via @starter/types; NOTE: this substep places them in apps/web/src/api/ which is an acceptable location — use src/api/)
- docs/implementation-plan/phase-07-web/04-api-client.md  (this substep, including the cross-phase dependency note)

Scope (do ONLY this):
1. Decide whether @starter/types is available: check if packages/types exists AND is built/exports DTOs.
   - If YES: add `@starter/types: workspace:*` to apps/web/package.json and import DTO types from it.
   - If NO: do NOT add the dep. Create apps/web/src/api/types.ts with a `// PLANVARIATION: stub until Phase 08.3 lands` header and minimal local DTO types matching the shape apps/api will use (best-effort — keep them narrow). You MUST then report this as an explicit deviation so the orchestrator logs a PLANVARIATION.
2. Create apps/web/src/api/client.ts:
   - export function createApiClient({ baseUrl }: { baseUrl: string }) returning an object with typed methods (e.g. getHealth(): Promise<HealthResponse>, and at least one resource method like getSomething(id: string): Promise<SomethingResponse>).
   - each method calls fetch(`${baseUrl}/...`) with the right method/headers and parses JSON.
   - JSDoc on createApiClient and each method.
3. Create apps/web/src/api/index.ts barrel re-exporting createApiClient and the DTO types used.
4. Create apps/web/src/api/client.test.ts: Vitest test that spies on globalThis.fetch (or uses msw if already a dep) and asserts a typed method issues the expected request and returns the typed response shape.
5. Create apps/web/.env.example with `VITE_API_URL=http://localhost:3000` (adjust port to what apps/api documents — if apps/api doesn't exist yet, use 3000 and note it). Do NOT create a committed .env.

Conventions:
- JSDoc on all public functions and types.
- Use import.meta.env.VITE_API_URL for the base URL at the call site (the client factory takes baseUrl explicitly so it's testable; the app wires it from import.meta.env at boot).
- TypeScript strict; no `any` without justification. The typed methods must use the DTO types (from @starter/types or the stub).
- Do NOT wire the client into a page yet — that is 07.5. Just create the lib + tests.

When done, run and report results for:
- pnpm install  (if you added @starter/types)
- pnpm -r typecheck
- pnpm vitest run  (for web — client.test.ts must pass)
- pnpm --filter web lint
- pnpm --filter web format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. ESPECIALLY report whether you used @starter/types or the local stub — this is a cross-phase dependency and the orchestrator must log a PLANVARIATION if you stubbed.
```

## Test plan

- `pnpm --filter web typecheck` passes.
- `pnpm vitest run` for `web` — `client.test.ts` passes: the spy/mock intercepts the request, the method returns the typed shape.
- `pnpm --filter web lint` — no errors.
- `pnpm --filter web format:check` — affected files formatted.
- `.env.example` exists and documents `VITE_API_URL`.

## Done criteria

- `apps/web/src/api/client.ts` exports `createApiClient` with typed methods.
- DTOs come from `@starter/types` (preferred) **or** from a clearly-marked local stub with a PLANVARIATION logged.
- `client.test.ts` green; typecheck/lint/format:check clean.
- `.env.example` documents `VITE_API_URL`.
- No deviation, OR a `PLANVARIATIONS.md` entry logged (mandatory if the stub fallback was used).

## Variation triggers

- **`@starter/types` not built yet (Phase 08 not landed)** — use the local stub fallback (`apps/web/src/api/types.ts` with the PLANVARIATION header) and report the deviation. The orchestrator will log it and a later substep (post-Phase-08) will switch imports to the real package.
- `apps/api` doesn't exist yet so the endpoint paths are guesses — pick conventional paths (`/health`, `/resources/:id`) and note them.
- `msw` is already a repo dep and a maintainer prefers it over `vi.spyOn(fetch)` — use whichever is consistent with the rest of the repo.
