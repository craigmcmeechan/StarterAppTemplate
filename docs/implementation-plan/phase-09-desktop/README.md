# Phase 09 — Desktop (Tauri V2 app: Vite + React frontend + Rust backend + SQLite)

**Goal:** Build `apps/desktop` — a Tauri V2 desktop application that reuses the **same** Vite + React frontend stack and the **same** UI component library as `apps/web` (`@starter/theme`, `@starter/ui-core`, `@starter/ui-ribbon`, `@starter/ui-renderer`, `@starter/ui-spec`), but backed by a Rust + SQLite layer exposed over Tauri's `invoke()` IPC rather than the Node/Postgres API. The phase demonstrates the template's core thesis: **one component library serves both web and desktop targets.** Done means a native window boots via `tauri dev`, a sample Rust command round-trips through `invoke()`, SQLite persists a row across restarts, a schema-driven screen renders via `<SchemaUI>`, and `tauri build` produces a platform bundle.

**Depends on:** Phase 04 (`@starter/ui-core`), Phase 05 (`@starter/ui-ribbon`), Phase 03 (`@starter/ui-renderer`), Phase 01 (`@starter/theme`), Phase 02 (`@starter/ui-spec`).

**Scope package:** `apps/desktop` (frontend in `apps/desktop/src/`, Rust crate in `apps/desktop/src-tauri/`).

## Substeps

| Substep                                    | Title                                                                                       | Status      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------- | ----------- |
| [09.1](./01-tauri-scaffold.md)             | Install Tauri CLI + scaffold Vite frontend + `src-tauri/` Rust crate                        | not started |
| [09.2](./02-tauri-config-and-frontend.md)  | `tauri.conf.json` + capabilities + frontend wiring (theme/registry/renderer parity)         | not started |
| [09.3](./03-rust-commands.md)              | Rust commands + app state + typed error enum + Rust unit test                               | not started |
| [09.4](./04-sqlite-and-migrations.md)      | SQLite (Tauri SQL plugin / sqlx) + migrations + sample query command + in-memory test       | not started |
| [09.5](./05-invoke-wrappers-and-screen.md) | Frontend `invoke()` wrappers + schema-driven CRUD screen via `<SchemaUI>`                   | not started |
| [09.6](./06-tauri-dev-build.md)            | `tauri dev` smoke + `tauri build` bundle + `turbo.json` wiring + `cargo fmt`/`cargo clippy` | not started |

## Phase test plan (run after 09.6)

- `pnpm --filter desktop build` — the Vite frontend builds the desktop webview assets (no TS errors).
- `cargo build` — the `src-tauri` Rust crate compiles (run from `apps/desktop/src-tauri/`).
- `tauri dev` — boots a native window, loads the Vite dev server, and a sample command round-trips via `invoke()`.
- `tauri build` — produces a platform bundle under `apps/desktop/src-tauri/target/` (or `**/target/`).
- Frontend quality gates green: `pnpm -r typecheck`, `pnpm --filter desktop lint`, `pnpm --filter desktop format:check`.
- Rust quality gates green: `cargo fmt --check` and `cargo clippy -- -D warnings` (run from `apps/desktop/src-tauri/`).
- Rust unit tests green: `cargo test` (the command-logic and SQLite tests from 09.3/09.4).

## Notes

- **Prerequisites:** The Tauri CLI is **not** installed locally at the start of this phase — 09.1 installs it (`pnpm add -Dw @tauri-apps/cli` or `cargo install tauri-cli`). The Rust toolchain is assumed present (verified `rustc`/`cargo` 1.94 per `docs/tech-stack.md`); if not, 09.1 is the place to flag it.
- **Backend split:** The desktop backend is **Rust + SQLite**, NOT the Node API/Postgres (web-only, per ADR 0003). Do not import `@starter/database` or `apps/api` from `apps/desktop`. The desktop frontend consumes the shared UI packages identically to `apps/web` — that parity is the point of the phase.
- **`**/target/` is the Rust build dir** and must be gitignored (handled in 09.1).
- Tauri V2 secures IPC through **capabilities/permissions** files in `src-tauri/capabilities/`; each command the frontend calls must be permitted (09.2 wires the initial set; 09.3/09.4 add capability entries as new commands land).
