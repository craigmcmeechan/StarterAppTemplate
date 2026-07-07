# Phase 09 — desktop · Substep 09.3 — Rust commands + app state + typed error enum + Rust unit test

**Status:** not started
**Depends on:** 09.2
**Scope package:** `apps/desktop`

## Goal

Implement the first real Rust backend logic in `src-tauri/`: a sample `#[tauri::command]` that takes typed request arguments, reads/writes `tauri::State`-managed app state, returns a typed response, and propagates errors via a typed error enum implementing `serde::Serialize` (so errors flow to the frontend as structured values, not opaque strings). Add a Rust unit test for the command's pure logic. This substep proves the `invoke()` round-trip contract end-to-end on the Rust side (SQLite lands in 09.4; the frontend `invoke()` wrappers land in 09.5). Done means `cargo build` + `cargo test` pass, `cargo clippy` is clean, and the command is registered on the `tauri::Builder` in `main.rs`.

## Files

- `apps/desktop/src-tauri/src/commands.rs` — the sample `#[tauri::command]` (e.g. `greet(name: &str, state: State<AppState>) -> Result<GreetResponse, AppError>`), the `AppState` struct held in `tauri::State`, the `GreetResponse` struct (`serde::Serialize`), and the `AppError` enum (`serde::Serialize`, `thiserror`-derived or manual `impl Display`). No `String` error fallback — errors are typed.
- `apps/desktop/src-tauri/src/state.rs` (or colocate in `commands.rs` if small) — `AppState` definition + constructor. `AppState` for now holds whatever the sample command needs (a counter, a map, etc.); SQLite is added in 09.4.
- `apps/desktop/src-tauri/src/error.rs` (or colocate) — `AppError` enum with variants (e.g. `InvalidInput`, `NotFound`, `Internal`), `serde::Serialize` so it serializes to the frontend as `{ kind: "InvalidInput", message: "..." }` (or the shape `docs/desktop-tauri.md` recommends), and `impl From<...>` for any underlying error types.
- `apps/desktop/src-tauri/src/main.rs` — register the command on `tauri::Builder::default().manage(AppState::new()).invoke_handler(tauri::generate_handler![commands::greet])`. Wire the state via `.manage(...)`.
- `apps/desktop/src-tauri/Cargo.toml` — add deps: `thiserror` (if used), ensure `serde` with `derive` feature. Keep `tauri` V2.
- `apps/desktop/src-tauri/capabilities/default.json` — add the specific permission for the `greet` command (the Tauri V2 capability entry the 09.2 TODO pointed at). If Tauri V2 auto-permits app-defined commands without an explicit capability entry, confirm and remove the TODO; otherwise add the entry.
- `apps/desktop/src-tauri/src/commands.rs` (or `tests.rs`) — a `#[cfg(test)] mod tests` with a Rust unit test exercising the command's pure logic (construct `AppState`, call the underlying function — not the `#[tauri::command]` wrapper, which needs a Tauri context — and assert the response / error variant).

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/desktop-tauri.md  (THE primary source: Rust commands + tauri::State + typed error via serde::Serialize, the list_items example, invoke() contract)
- docs/architecture.md  (desktop backend = Rust, NOT Node/Postgres)
- docs/repository-structure.md  (src-tauri/src/ holds commands, state, error types, db module)
- docs/implementation-plan/phase-09-desktop/03-rust-commands.md  (this substep)

Scope (do ONLY this):
1. Create apps/desktop/src-tauri/src/error.rs: an AppError enum implementing serde::Serialize so errors flow to the frontend as structured JSON (e.g. { "kind": "InvalidInput", "message": "name must not be empty" }). Use thiserror for Display + From conversions if convenient, but the serialization shape is what matters. Variants: at minimum InvalidInput, NotFound, Internal. Add `impl From<serde_json::Error>` (or whatever underlying errors arise) so ? works in the command. Add a Rust doc-comment on the enum and each variant.
2. Create apps/desktop/src-tauri/src/state.rs (or colocate in commands.rs if small): AppState struct held via tauri::State. For this substep it holds non-DB state (e.g. a Mutex<HashMap<String, GreetResponse>> or a counter) — SQLite lands in 09.4. AppState::new() constructor. Doc-comments.
3. Create apps/desktop/src-tauri/src/commands.rs: a sample #[tauri::command] greet(name: &str, state: State<'_, AppState>) -> Result<GreetResponse, AppError>. Define GreetResponse (serde::Serialize, e.g. { message: String, count: u32 }). Put the pure logic in a free function greet_inner(name: &str, state: &AppState) -> Result<GreetResponse, AppError> so the unit test can call it without a Tauri context; the #[tauri::command] wrapper delegates to greet_inner. Validate input (non-empty name -> AppError::InvalidInput otherwise). Doc-comments on the command and the inner function.
4. Update apps/desktop/src-tauri/src/main.rs: tauri::Builder::default().manage(AppState::new()).invoke_handler(tauri::generate_handler![commands::greet]).run(...). Keep the rest of main.rs as 09.1 left it.
5. Update apps/desktop/src-tauri/Cargo.toml: add thiserror if used; ensure serde has the derive feature.
6. Update apps/desktop/src-tauri/capabilities/default.json: add the permission for the greet command. If Tauri V2 auto-permits app-defined commands (no capability entry needed), confirm in the Tauri V2 docs and remove the 09.2 TODO; otherwise add the explicit permission entry. Document which you did.
7. Add a Rust unit test: in commands.rs (or tests.rs), #[cfg(test)] mod tests with a test that constructs AppState, calls greet_inner with valid input and asserts the response, and a test that calls with invalid input (empty name) and asserts AppError::InvalidInput. Use cargo test to run.

Conventions:
- Rust doc-comments (///) on all public items: commands, structs, enums, enum variants, functions.
- idiomatic Rust: clippy-clean, no `unwrap()`/`expect()` in command paths (only in tests or `main.rs`'s final `.expect()`), use `?` for error propagation.
- No `any`-equivalent: no `Box<dyn Error>` returns — errors are the typed AppError.
- Tauri V2 command conventions: state via `State<'_, T>`, command functions are `pub fn` (or `pub async fn` if needed — keep sync here), arguments are deserialized by name from the invoke() payload.
- Do NOT add SQLite or the Tauri SQL plugin here — 09.4 does. Do NOT add the frontend invoke() wrappers — 09.5 does.

When done, run and report results for:
- cargo build  (from apps/desktop/src-tauri/)
- cargo test  (the unit tests must pass)
- cargo fmt --check
- cargo clippy -- -D warnings
- cargo build with the command registered (verify main.rs compiles with generate_handler![commands::greet])
- pnpm --filter desktop typecheck  (frontend unaffected, but confirm nothing broke)
- pnpm --filter desktop lint
- pnpm --filter desktop format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `cargo build` (from `apps/desktop/src-tauri/`) — compiles with the command registered.
- `cargo test` — the unit tests pass (valid input returns the expected `GreetResponse`; empty name returns `AppError::InvalidInput`).
- `cargo fmt --check` — Rust formatting clean.
- `cargo clippy -- -D warnings` — no warnings.
- `pnpm --filter desktop typecheck` / `lint` / `format:check` — frontend unaffected, still green.
- Capability file: either the `greet` permission is added explicitly or confirmed auto-permitted (document which).

## Done criteria

- `commands.rs` / `state.rs` / `error.rs` (or a single colocated module) exist with doc-comments.
- `AppError` implements `serde::Serialize` and serializes to a structured shape (not a bare string).
- `greet` command is registered on `tauri::Builder` via `generate_handler!` and `AppState` via `.manage(...)`.
- Rust unit tests green; `cargo build` + `cargo clippy -- -D warnings` + `cargo fmt --check` green.
- Capability for `greet` is either explicitly added or confirmed auto-permitted (documented in the diff).
- No SQLite / Tauri SQL plugin code yet.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- Tauri V2 auto-permits app-defined commands without a capability entry (the V2 model changed from V1) — confirm and remove the 09.2 TODO rather than adding a redundant permission; log.
- `thiserror` adds a dependency the repo would rather avoid — implement `impl Display` + `impl std::error::Error` manually and log.
- The sample `greet` command shape in `docs/desktop-tauri.md` uses `Result<Vec<Item>, String>` (string error) — this substep deliberately upgrades to a typed error enum; that's an intentional improvement over the doc's minimal example, not a deviation, but note it in the diff so the orchestrator knows.
- `State<'_, T>` requires `T: Send + Sync` and `AppState`'s interior mutability (Mutex) needs a concrete type — pick `Mutex<...>` and log if a different sync primitive is more idiomatic.
