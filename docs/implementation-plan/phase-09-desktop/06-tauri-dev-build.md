# Phase 09 — desktop · Substep 09.6 — `tauri dev` smoke + `tauri build` bundle + `turbo.json` wiring + `cargo fmt`/`cargo clippy`

**Status:** not started
**Depends on:** 09.5
**Scope package:** `apps/desktop`

## Goal

Close Phase 09: verify `tauri dev` boots a native window and the sample `greet` / `list_items` / `upsert_item` commands round-trip via `invoke()`; verify `tauri build` produces a platform bundle under `**/target/`; wire `desktop:dev` and `desktop:build` into `turbo.json` (dev persistent + not cached; build with `outputs: **/target/**`, not cached initially); and confirm the Rust quality gates `cargo fmt --check` and `cargo clippy -- -D warnings` pass. Done means the phase test plan (README) is green and the desktop app is a working Tauri V2 build artifact.

## Files

- `turbo.json` — add/extend tasks: `desktop:dev` (persistent: true, cache: false — long-running `tauri dev`) and `desktop:build` (`outputs: ["**/target/**"]`, cache: false initially — Tauri builds are slow and not worth caching yet; can be enabled later). Ensure the tasks have the right `dependsOn` for upstream `^build` of the shared UI packages (so `@starter/ui-core` etc. build before the desktop frontend bundles them).
- Root `package.json` — confirm `desktop:dev` and `desktop:build` scripts delegate to `turbo run desktop:dev` / `turbo run desktop:build` (or `pnpm --filter desktop dev` / `build` — pick the convention the repo uses for `apps/web` and match it).
- `apps/desktop/src-tauri/` — no code change expected here; this substep is wiring + verification. If `cargo fmt --check` or `cargo clippy -- -D warnings` fail, fix the offending Rust in place (the `src/` files from 09.3/09.4) and note the fix.
- `apps/desktop/src-tauri/.gitignore` / root `.gitignore` — confirm `**/target/` and `apps/desktop/dist/` are gitignored (09.1 should have handled this; verify).

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/desktop-tauri.md  (THE primary source: pnpm desktop:dev / desktop:build scripts, tauri dev boots Vite + native window, tauri build produces a native bundle per tauri.conf.json, turbo.json adds desktop:dev (long-running, not cached) and desktop:build (cached) — NOTE: this substep sets desktop:build to NOT cached initially per the plan, since Tauri builds are slow and cache tuning is a later concern)
- docs/architecture.md  (Turborepo pipeline: build/dev/lint/test/typecheck + desktop:dev/desktop:build)
- docs/repository-structure.md  (turbo.json tasks list; **/target/ is the Rust build dir)
- docs/implementation-plan/phase-07-web/06-build-e2e.md  (THE parity reference — how apps/web wired its build + turbo tasks; mirror the structure)
- docs/implementation-plan/phase-09-desktop/06-tauri-dev-build.md  (this substep)

Scope (do ONLY this):
1. Wire turbo.json: add a `desktop:dev` task (persistent: true, cache: false — `tauri dev` is long-running and not cacheable). Add a `desktop:build` task with `outputs: ["**/target/**"]` and `cache: false` initially (Tauri builds are slow; caching can be enabled later — note this choice in the diff). Set `dependsOn` to include `^build` so the shared UI packages (@starter/ui-core, ui-ribbon, ui-renderer, theme, ui-spec) build before the desktop frontend bundles them. Match the task-naming convention apps/web uses (if apps/web uses generic `build`/`dev`, decide whether `desktop:dev`/`desktop:build` are separate tasks or the generic ones with a filter — follow the existing turbo.json from Phase 00.5 and log the alignment).
2. Root package.json: ensure `desktop:dev` and `desktop:build` scripts delegate to turbo (or to `pnpm --filter desktop dev`/`build`) — match whatever apps/web's root scripts do.
3. Verify the runtime smoke: `pnpm --filter desktop exec tauri dev` — boot a native window, confirm the CRUD screen from 09.5 renders, confirm `greet` round-trips (e.g. via a button that calls the wrapper), confirm `list_items` shows the seeded rows, confirm `upsert_item` adds a row and the list updates. Kill the dev server. If a display/headless environment is unavailable, report that explicitly and rely on the compile-time gates (cargo build + vite build) + the cargo test suite from 09.3/09.4 as the gate; the orchestrator will decide whether to defer the runtime smoke.
4. Verify `tauri build`: `pnpm --filter desktop exec tauri build` (or `pnpm --filter desktop build` if the build script is `tauri build`) — must produce a platform bundle under apps/desktop/src-tauri/target/ (or the bundle dir tauri.conf.json specifies). Report the bundle path + size. This may be slow — that's expected. If tauri build fails in a headless environment for windowing reasons, report and rely on `cargo build` + `vite build` as the compile-time gate; note the defer.
5. Run the Rust quality gates: `cargo fmt --check` and `cargo clippy -- -D warnings` from apps/desktop/src-tauri/. If either fails, fix the offending Rust in place (the src/ files from 09.3/09.4) and note the fix in the diff. Do NOT introduce new code beyond formatting/lint fixes.
6. Confirm **/target/ and apps/desktop/dist/ are gitignored (root .gitignore or apps/desktop/src-tauri/.gitignore from 09.1). Add entries if missing.

Conventions:
- No new application code here — this substep is wiring + verification + fmt/clippy fixes only.
- Rust doc-comments preserved; clippy fixes must not remove documentation.
- Do NOT cache desktop:build yet — set cache: false and note that caching can be enabled later.
- Do NOT modify the frontend or Rust backend beyond lint/format fixes.

When done, run and report results for:
- pnpm --filter desktop typecheck
- pnpm --filter desktop lint
- pnpm --filter desktop format:check
- pnpm --filter desktop exec tauri dev  (runtime smoke — boot, verify greet + list_items + upsert_item round-trip, kill. Skip if headless and note it.)
- pnpm --filter desktop exec tauri build  (produces a bundle — report path + size. Skip if headless and note it.)
- cargo fmt --check  (from apps/desktop/src-tauri/)
- cargo clippy -- -D warnings  (from apps/desktop/src-tauri/)
- cargo test  (the 09.3/09.4 suites, still green)
- pnpm turbo run desktop:build --filter=desktop  (or the equivalent, confirming the turbo task wiring works)

Do NOT commit. Return: a bullet diff summary (files created/changed — should be minimal: turbo.json + root package.json + any fmt/clippy fixes), test results, the runtime smoke outcome (passed / deferred-headless), the tauri build bundle path + size (or deferred), and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter desktop typecheck` / `lint` / `format:check` — green.
- `pnpm --filter desktop exec tauri dev` — boots a native window; `greet`, `list_items`, and `upsert_item` round-trip via `invoke()` (or deferred to a manual smoke if headless, explicitly noted).
- `pnpm --filter desktop exec tauri build` — produces a platform bundle under `**/target/` (or deferred if headless, explicitly noted).
- `cargo fmt --check` and `cargo clippy -- -D warnings` (from `apps/desktop/src-tauri/`) — clean.
- `cargo test` — the 09.3/09.4 suites still green.
- `turbo.json` has `desktop:dev` (persistent, not cached) and `desktop:build` (`outputs: ["**/target/**"]`, not cached) with the right `dependsOn`.
- `pnpm turbo run desktop:build --filter=desktop` (or equivalent) runs the pipeline correctly.
- `**/target/` and `apps/desktop/dist/` gitignored.

## Done criteria

- `turbo.json` has `desktop:dev` (persistent, `cache: false`) and `desktop:build` (`outputs: ["**/target/**"]`, `cache: false`) wired with upstream `^build` deps.
- `tauri dev` boots a native window and the sample commands round-trip (or deferred, explicitly noted).
- `tauri build` produces a bundle (or deferred, explicitly noted).
- `cargo fmt --check` + `cargo clippy -- -D warnings` + `cargo test` green.
- Frontend typecheck/lint/format:check green.
- Phase 09 README "Phase test plan" is green (or the headless-deferred items are explicitly noted for a manual smoke).
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- `tauri dev` / `tauri build` cannot run in a headless environment (no display, no windowing toolkit) — rely on `cargo build` + `vite build` + `cargo test` as the compile-time gate and defer the runtime smoke to a manual check on a desktop environment; log explicitly.
- `turbo.json`'s task naming requires generic `build`/`dev` with a filter rather than `desktop:build`/`desktop:dev` — follow the existing convention (Phase 00.5) and log the alignment.
- `tauri build` is prohibitively slow in the dev/CI environment (Rust release build of the Tauri shell + webview) — set `cache: true` for `desktop:build` after all to avoid rebuilds, and log (this substep defaults to `cache: false` but the orchestrator may accept enabling it).
- `cargo clippy -- -D warnings` flags a lint in 09.3/09.4 code that requires a non-trivial fix — fix in place if minor; if it reveals a design issue, log a PLANVARIATION and apply the minimal fix.
- The platform bundle is produced under a different path than `**/target/` (e.g. `src-tauri/target/release/bundle/...`) — adjust the `outputs` glob and log.
