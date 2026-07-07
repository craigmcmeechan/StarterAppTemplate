# Phase 09 — desktop · Substep 09.5 — Frontend `invoke()` wrappers + schema-driven CRUD screen via `<SchemaUI>`

**Status:** not started
**Depends on:** 09.4
**Scope package:** `apps/desktop`

## Goal

Wire the frontend to the Rust backend: typed `invoke()` wrappers in `apps/desktop/src/lib/tauri.ts` calling the `greet`, `list_items`, and `upsert_item` commands from 09.3/09.4, and a sample schema-driven CRUD screen that uses them — a small UI that lists `Item` rows from SQLite, upserts a row, and renders the whole thing through `<SchemaUI>` from `@starter/ui-renderer` using a `PageSpec` (so the data-driven rendering path is exercised on desktop, parity with `apps/web`'s schema-driven page). Done means the frontend typechecks, the wrappers are typed against the Rust response/error shapes, and the screen renders in `tauri dev` with a working list+upsert round-trip.

## Files

- `apps/desktop/src/lib/tauri.ts` — typed `invoke()` wrappers: `db.listItems(): Promise<Item[]>`, `db.upsertItem(item: Item): Promise<Item>`, and `greet(name: string): Promise<GreetResponse>`. Import `invoke` from `@tauri-apps/api/core`. Define the `Item` and `GreetResponse` TS types matching the Rust structs' serialized shapes (mirror the Rust field names — Tauri serializes `created_at` snake_case by default unless the Rust side renames; align here). JSDoc on every exported function and type. Errors arrive as the `AppError` shape from 09.3 — re-type them here (`AppError` TS interface) and surface to callers.
- `apps/desktop/src/pages/` (or `src/screens/`) — a sample CRUD screen (TSX) that renders via `<SchemaUI>` with a `PageSpec` composed of the shared components (a list/Table from `@starter/ui-core` + a form/Button for upsert), calling the `db.*` wrappers. Match the schema-driven approach `apps/web` uses (07.3/07.5) so the same rendering path is exercised.
- `apps/desktop/src/App.tsx` — render the CRUD screen (or wire it as the `PageSpec` the app's `<SchemaUI>` renders). JSDoc.
- `apps/desktop/src/main.tsx` — no structural change from 09.2, but confirm the registry imports + `ThemeProvider` are still in place.
- `apps/desktop/package.json` — add `@tauri-apps/api` as a dependency (the `invoke()` client). Confirm `@tauri/tsconfig/tauri.json`'s `types` includes it (from Phase 00.2); if not, add it to `tsconfig.json` `compilerOptions.types`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/desktop-tauri.md  (THE primary source: the invoke() wrapper example in src/lib/tauri.ts, the db object shape, @tauri-apps/api/core import)
- docs/architecture.md  (desktop frontend consumes the SAME UI packages as apps/web; backend is Rust+SQLite via invoke(), NOT apps/api over HTTP)
- docs/repository-structure.md  (apps/desktop/src/lib/ holds Tauri invoke() wrappers; src/pages/ holds PageSpecs)
- docs/schema-driven-ui.md  (PageSpec + <SchemaUI>)
- docs/implementation-plan/phase-07-web/04-api-client.md and 05-routing-and-pages.md  (THE parity reference — apps/web's API client + page wiring; mirror the structure but with invoke() instead of fetch)
- docs/implementation-plan/phase-09-desktop/03-rust-commands.md and 04-sqlite-and-migrations.md  (the Rust command names + request/response shapes the wrappers must match)
- docs/implementation-plan/phase-09-desktop/05-invoke-wrappers-and-screen.md  (this substep)

Scope (do ONLY this):
1. Add @tauri-apps/api as a dependency in apps/desktop/package.json. Run pnpm install. Confirm @starter/tsconfig/tauri.json's types include @tauri-apps/api (Phase 00.2); if not, add it to apps/desktop/tsconfig.json compilerOptions.types.
2. Create apps/desktop/src/lib/tauri.ts: import { invoke } from '@tauri-apps/api/core'. Export TS types Item, GreetResponse, AppError matching the Rust structs' serialized shapes (Rust serde default is snake_case — confirm the field names against 09.3/09.4's actual Rust structs; if the Rust side uses serde rename_all = "camelCase", match that). Export a db object: db.listItems = () => invoke<Item[]>('list_items'); db.upsertItem = (item: Item) => invoke<Item>('upsert_item', { item }); and a greet wrapper greet = (name: string) => invoke<GreetResponse>('greet', { name }). JSDoc on every exported function and type. Note that invoke() rejects with the AppError shape (the serialized AppError enum) — document that in JSDoc.
3. Create a sample CRUD screen that uses the wrappers and renders via <SchemaUI>: a PageSpec composed of shared components from @starter/ui-core (a list/Table for the items + a form/Button for upsert), with event handlers (from @starter/ui-renderer's declarative handler resolution, matching apps/web's 07.5 approach) that call db.listItems() on mount and db.upsertItem(item) on submit. Match apps/web's schema-driven page structure so the same rendering path is exercised on desktop.
4. Wire the CRUD screen into apps/desktop/src/App.tsx (render it directly, or as the PageSpec the app's <SchemaUI> renders — match apps/web's 07.5 choice). JSDoc on App and any local types.
5. Confirm apps/desktop/src/main.tsx still has the 09.2 wiring (ThemeProvider + registry self-imports + <SchemaUI>).

Conventions:
- JSDoc on all public frontend functions, types, and React component props.
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification. The invoke() wrappers must be fully typed — no `invoke<any>`.
- The TS types must match the Rust serialized shapes exactly — verify against 09.3/09.4's actual Rust struct definitions, do not assume.
- Do NOT use fetch() or apps/api — desktop calls Rust via invoke() only.
- Do NOT modify the Rust backend — 09.3/09.4 are done. If a Rust response shape doesn't match what the frontend needs, flag it as a deviation (the orchestrator will decide whether to revise 09.3/09.4 or adjust the frontend).

When done, run and report results for:
- pnpm install  (picks up @tauri-apps/api)
- pnpm --filter desktop typecheck
- pnpm --filter desktop lint
- pnpm --filter desktop format:check
- pnpm --filter desktop build  (or `pnpm --filter desktop exec vite build` if the build script is `tauri build`)
- pnpm --filter desktop exec tauri dev  (SMOKE — boot a native window, confirm the CRUD screen lists the seeded rows from 09.4's migration and upserting a row updates the list, then kill it. Skip the runtime smoke if headless and note it; the compile-time smokes above are the gate.)

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm install` succeeds; `@tauri-apps/api` resolves.
- `pnpm --filter desktop typecheck` — the `invoke()` wrappers and the CRUD screen typecheck (types match Rust shapes).
- `pnpm --filter desktop build` (or `vite build`) — frontend builds.
- `pnpm --filter desktop lint` and `pnpm --filter desktop format:check` — clean.
- `tauri dev` smoke — native window shows the CRUD screen; the list renders the seeded rows; upserting a row updates the list (or deferred to 09.6 if headless).
- No `fetch` to `apps/api` anywhere in `apps/desktop`.

## Done criteria

- `apps/desktop/src/lib/tauri.ts` exists with typed `db.listItems`/`db.upsertItem` and `greet` wrappers (JSDoc'd).
- `Item` / `GreetResponse` / `AppError` TS types match the Rust serialized shapes (verified against 09.3/09.4).
- A schema-driven CRUD screen renders via `<SchemaUI>` using the shared `@starter/ui-core` components, exercising the same rendering path as `apps/web`.
- Frontend typecheck/lint/format:check green; `vite build` green.
- `tauri dev` smoke shows the list+upsert round-trip working (or deferred to 09.6).
- No `fetch` / `apps/api` / `@starter/database` imports.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- Rust serde default field naming (snake_case) mismatches the TS conventions — either add `#[serde(rename_all = "camelCase")]` on the Rust structs (requires touching 09.3/09.4 — log a PLANVARIATION) or use snake_case in the TS types (log).
- `@starter/ui-core` lacks a Table/List component suitable for the CRUD list (Phase 04 may not have shipped one) — compose the list from available atoms (e.g. a `ul` of `Text`/`Button` rows) and log the simplification; the point is to exercise `<SchemaUI>`, not to ship a polished table.
- `@tauri-apps/api`'s `invoke` import path moved in a newer V2 release (`@tauri-apps/api/core` vs `@tauri-apps/api/tauri`) — use the installed version's path and log.
- The declarative handler resolution in `@starter/ui-renderer` (from Phase 03) doesn't support async handlers calling `invoke()` — fall back to a TSX screen with direct `useEffect`/`onClick` calls to the wrappers (still rendering via `<SchemaUI>` for the layout) and log.
