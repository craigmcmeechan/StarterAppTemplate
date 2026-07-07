# Phase 09 — desktop · Substep 09.4 — SQLite persistence (Tauri SQL plugin / sqlx) + migrations + sample query command + in-memory test

**Status:** not started
**Depends on:** 09.3
**Scope package:** `apps/desktop`

## Goal

Add SQLite persistence to the Rust backend: a migrations folder, a DB module that runs migrations on startup and exposes query helpers, and a sample query command (`list_items` / `upsert_item`) that reads/writes a small table via `tauri::State`-held DB connection. Choose between the **Tauri SQL plugin** (`tauri-plugin-sql`) and **`sqlx`** — the default is the Tauri SQL plugin per `docs/desktop-tauri.md`, but if it requires extra capability/plugin wiring or doesn't fit the typed-command model well, use `sqlx` and log. Add a Rust test against an in-memory SQLite DB. Done means `cargo build` + `cargo test` pass, `cargo clippy` is clean, and the sample command is registered on the `tauri::Builder`.

## Files

- `apps/desktop/src-tauri/migrations/0001_init.sql` (or the Tauri SQL plugin's migration file shape) — creates a sample table (e.g. `items(id INTEGER PRIMARY KEY, name TEXT NOT NULL, created_at TEXT NOT NULL)`) and seeds a row or two.
- `apps/desktop/src-tauri/src/db.rs` — the DB module: a `Db` struct wrapping the connection (Tauri SQL plugin handle or `sqlx::SqlitePool`/`SqliteConnection`), a `Db::new()`/`Db::connect()` constructor that runs migrations, and query helpers `list_items()` / `upsert_item(item: Item)` returning typed `Item` structs. Doc-comments.
- `apps/desktop/src-tauri/src/commands.rs` — add `list_items(db: State<'_, Db>) -> Result<Vec<Item>, AppError>` and `upsert_item(item: Item, db: State<'_, Db>) -> Result<Item, AppError>` commands. Reuse `AppError` from 09.3 (add a `Database` variant wrapping the DB error, or `Internal`). Delegate to pure `*_inner` functions for testability where feasible.
- `apps/desktop/src-tauri/src/state.rs` — `AppState` now holds the `Db` (or the `Db` is managed directly via `.manage(Db::connect(...)?)`); reconcile with 09.3's `AppState`. Doc-comments.
- `apps/desktop/src-tauri/src/main.rs` — register `list_items` and `upsert_item` in `generate_handler!`, and ensure the DB is built + migrations run on startup (via `.manage(Db::connect(...)?)` or `.plugin(tauri_plugin_sql::Builder::default().add_migrations(...).build())` for the plugin route).
- `apps/desktop/src-tauri/Cargo.toml` — add the chosen SQLite dep: `tauri-plugin-sql` with the `sqlite` feature (plugin route), or `sqlx` with `runtime-tokio` + `sqlite` features (sqlx route). Add any feature flags the chosen route requires.
- `apps/desktop/src-tauri/capabilities/default.json` — if using the Tauri SQL plugin, add the SQL plugin permission (`sql:default` or the specific allow-load/allow-execute permissions) to the main window's capability. If using `sqlx`, no extra capability is needed (the DB is server-side Rust, not a plugin) — confirm and remove the 09.2 TODO.
- `apps/desktop/src-tauri/src/db.rs` (or `tests.rs`) — a `#[cfg(test)] mod tests` with a Rust test that constructs an in-memory SQLite DB (`sqlite::memory:` or `sqlite::memory:?cache=shared` per the chosen route), runs migrations, inserts an item, lists items, and asserts the round-trip.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/desktop-tauri.md  (THE primary source: SQLite via Tauri SQL plugin OR sqlx; migrations in src-tauri/migrations/; the list_items/upsert_item command example; capabilities/permissions for the SQL plugin)
- docs/architecture.md  (desktop = Rust + SQLite, NOT Postgres/Prisma/@starter/database)
- docs/repository-structure.md  (src-tauri/migrations/ + src-tauri/src/ db module)
- docs/implementation-plan/phase-09-desktop/03-rust-commands.md  (AppState + AppError from 09.3 — reuse them)
- docs/implementation-plan/phase-09-desktop/04-sqlite-and-migrations.md  (this substep)

Scope (do ONLY this):
1. CHOOSE the SQLite approach. Default: the Tauri SQL plugin (tauri-plugin-sql with the sqlite feature), per docs/desktop-tauri.md. If the plugin's migration API or capability wiring doesn't fit the typed-command model from 09.3 well, use sqlx (sqlite + runtime-tokio features) instead. Document the choice and one-line reason in the diff. This is an expected variation — log a PLANVARIATION if you pick sqlx OR if the plugin requires more capability wiring than the docs show.
2. Create apps/desktop/src-tauri/migrations/0001_init.sql (or the plugin's migration file shape): CREATE TABLE items (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, created_at TEXT NOT NULL); plus an INSERT seeding one or two rows. Doc-comment (SQL comment) at the top.
3. Create apps/desktop/src-tauri/src/db.rs: a Db struct wrapping the connection. Db::connect() (or Db::new()) runs migrations on startup. Query helpers list_items() -> Result<Vec<Item>, AppError> and upsert_item(item: Item) -> Result<Item, AppError>. Define an Item struct (serde::Serialize + serde::Deserialize + sqlx::FromRow if using sqlx). Doc-comments on Db, Item, and each helper.
4. Update apps/desktop/src-tauri/src/commands.rs: add list_items(db: State<'_, Db>) -> Result<Vec<Item>, AppError> and upsert_item(item: Item, db: State<'_, Db>) -> Result<Item, AppError> #[tauri::command]s. Reuse AppError from 09.3 — add a Database variant (wrapping the DB error) or an Internal variant. Delegate to pure *_inner functions where possible for testability.
5. Update apps/desktop/src-tauri/src/state.rs / main.rs: AppState holds the Db (or manage Db directly). Register list_items + upsert_item in generate_handler!. Ensure migrations run on startup (plugin route: .plugin(tauri_plugin_sql::Builder::default().add_migrations(...).build()); sqlx route: Db::connect() runs migrations before .manage()).
6. Update apps/desktop/src-tauri/Cargo.toml: add the chosen SQLite dep with the right features.
7. Update apps/desktop/src-tauri/capabilities/default.json: if using the Tauri SQL plugin, add the SQL plugin permission (sql:default or the specific allow-load/allow-execute permissions the plugin requires) to the main window's capability. If using sqlx, no extra capability is needed — remove the 09.2 TODO and note that.
8. Add a Rust test against an in-memory SQLite DB: in db.rs (or tests.rs), #[cfg(test)] mod tests with a test that connects to sqlite::memory: (or the plugin's in-memory path), runs migrations, upserts an item, lists items, and asserts the round-trip. Use cargo test to run.

Conventions:
- Rust doc-comments (///) on all public items: Db, Item, helpers, commands.
- idiomatic Rust: clippy-clean, ? for error propagation, no unwrap()/expect() in command paths (tests ok).
- Reuse AppError from 09.3 — do not introduce a parallel error type. Add a Database/Internal variant if needed.
- No @starter/database / Prisma / Postgres anywhere — desktop is SQLite-only.
- Do NOT add the frontend invoke() wrappers here — 09.5 does.

When done, run and report results for:
- cargo build  (from apps/desktop/src-tauri/)
- cargo test  (in-memory SQLite round-trip test passes)
- cargo fmt --check
- cargo clippy -- -D warnings
- pnpm --filter desktop typecheck / lint / format:check  (frontend unaffected)

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, the SQLite approach chosen (plugin vs sqlx) with a one-line reason, and any deviation from the plan. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `cargo build` (from `apps/desktop/src-tauri/`) — compiles with the SQLite dep + new commands registered.
- `cargo test` — the in-memory SQLite round-trip test passes (upsert then list returns the row).
- `cargo fmt --check` and `cargo clippy -- -D warnings` — clean.
- Capability file: SQL plugin permission added (plugin route) OR confirmed unnecessary (sqlx route) — documented.
- `pnpm --filter desktop typecheck` / `lint` / `format:check` — frontend unaffected, green.

## Done criteria

- `migrations/0001_init.sql` exists with the `items` table.
- `db.rs` exists with `Db`, `Item`, and `list_items`/`upsert_item` helpers (doc-commented).
- `list_items` and `upsert_item` commands are registered on `tauri::Builder` and reuse `AppError`.
- SQLite approach chosen and documented (plugin or sqlx); if it required extra capability wiring, a `PLANVARIATIONS.md` entry is logged.
- Rust unit test against in-memory SQLite green; `cargo build` + `cargo clippy -- -D warnings` + `cargo fmt --check` green.
- No `@starter/database` / Prisma / Postgres imports anywhere.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- Tauri SQL plugin's migration API requires a specific `Migration` struct / `kind: MigrationKind` shape not shown in `docs/desktop-tauri.md` — follow the installed plugin's API and log.
- Tauri SQL plugin's capability permission identifier (`sql:default` vs `sql:allow-load`/`sql:allow-execute`) differs across versions — add the specific identifiers the installed version requires and log.
- The plugin's typed-command integration is awkward (the plugin manages its own state, making `State<'_, Db>` redundant) — switch to `sqlx` and manage the pool directly; log a PLANVARIATION.
- `sqlx`'s `runtime-tokio` feature pulls a tokio version that conflicts with Tauri's runtime — use `runtime-async-std` or the synchronous `rusqlite` crate and log.
- In-memory SQLite test path differs (`sqlite::memory:` vs `sqlite::memory:?cache=shared` vs plugin's in-memory) — use whichever the chosen route supports and log.
