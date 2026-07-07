# Phase 09 — desktop · Substep 09.1 — Install Tauri CLI + scaffold Vite frontend + `src-tauri/` Rust crate

**Status:** not started
**Depends on:** 04.14, 05.6, 03.6, 01.6
**Scope package:** `apps/desktop`

## Goal

Install the Tauri CLI as a prerequisite and scaffold the `apps/desktop` workspace as a Tauri V2 app: a Vite + React frontend (`apps/desktop/src/`) adapted to the monorepo (same shape as `apps/web`), plus a Rust crate at `apps/desktop/src-tauri/` with `Cargo.toml`, `tauri.conf.json`, `build.rs`, `src/main.rs`, and a minimal capabilities file. This is the empty husk — no theme/registry wiring, no commands beyond the scaffold default, no SQLite yet. Done means `pnpm --filter desktop build` builds the Vite frontend, `cargo build` compiles the Rust crate from `src-tauri/`, and `tauri dev` boots a native window showing the placeholder frontend.

## Files

- `apps/desktop/package.json` — `name: "desktop"`, `private: true`; scripts `dev` → `tauri dev`, `build` → `tauri build`, `desktop:dev` → `tauri dev`, `desktop:build` → `tauri build`, `typecheck` → `tsc --noEmit`, `lint` → `eslint .`, `format:check` → `prettier --check .`; devDeps `vite`, `@vitejs/plugin-react`, `react`, `react-dom`, `@types/react`, `@types/react-dom`; workspace deps on `@starter/tsconfig`, `@starter/eslint-config` (UI/theme/renderer deps land in 09.2).
- `apps/desktop/vite.config.ts` — Vite config with `@vitejs/plugin-react`; same shape as `apps/web/vite.config.ts`.
- `apps/desktop/tsconfig.json` — extends `@starter/tsconfig/tauri.json` (which extends `web.json` + adds `@tauri-apps/api` types); `include: ["src"]`.
- `apps/desktop/tsconfig.node.json` — for `vite.config.ts`.
- `apps/desktop/eslint.config.mjs` — flat config importing `@starter/eslint-config/web` (frontend is a Vite SPA like `apps/web`).
- `apps/desktop/index.html` — Vite entry mounting `/src/main.tsx`.
- `apps/desktop/src/main.tsx` — `ReactDOM.createRoot` rendering `<App />` (strict mode). No theme/registry imports yet.
- `apps/desktop/src/App.tsx` — placeholder `<App>` with JSDoc.
- `apps/desktop/src-tauri/Cargo.toml` — Rust crate manifest; name matching the tauri.conf.json app identity; deps `tauri` (V2), `serde`, `serde_json`; `[build-dependencies]` `tauri-build`; `[features]` default `[]` (per Tauri V2 custom-protocol setup).
- `apps/desktop/src-tauri/tauri.conf.json` — minimal Tauri V2 config: app identity (`identifier` e.g. `com.starter.desktop`), `productName`, `version`, `build.frontendDist` pointing at the Vite build output (`../dist`), `build.devUrl` pointing at the Vite dev server (e.g. `http://localhost:5173`), `app.windows` with a single main window, `bundle` defaults. (Full capabilities wiring lands in 09.2.)
- `apps/desktop/src-tauri/build.rs` — `fn main() { tauri_build::build() }`.
- `apps/desktop/src-tauri/src/main.rs` — `tauri::Builder::default().run(tauri::generate_context!()).expect("...")` with a `#[cfg_attr(mobile, tauri::mobile_entry_point)]` guard if the scaffold recommends it. No commands registered yet beyond what the scaffold emits.
- `apps/desktop/src-tauri/capabilities/default.json` — minimal Tauri V2 capability granting the main window access to the app's own commands (the core/`core:default` set the scaffold emits). 09.2 expands this.
- `apps/desktop/src-tauri/.gitignore` — ignore `target/` (or ensure the root `.gitignore` covers `**/target/`).
- Root `package.json` — add `desktop:dev` and `desktop:build` scripts delegating to `turbo run desktop:dev` / `turbo run desktop:build` (turbo wiring lands in 09.6; here just add the root scripts or note they are added in 09.6 — keep this substep to scaffolding).
- Root `.gitignore` — ensure `**/target/` is ignored (Rust build output).

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/desktop-tauri.md  (THE primary source: Tauri V2 structure, src-tauri/ crate, tauri.conf.json, capabilities, invoke(), Cargo.toml contents)
- docs/architecture.md  (desktop = Rust + SQLite, NOT the Node API/Postgres — ADR 0003; frontend reuses the same UI lib as apps/web)
- docs/repository-structure.md  (apps/desktop layout: Vite frontend + src-tauri/ Rust crate + Cargo.toml; tsconfig tauri.json; **/target/ is the Rust build dir)
- docs/tech-stack.md  (Tauri V2, Rust, SQLite; note Tauri CLI is NOT yet installed locally — this substep installs it)
- docs/implementation-plan/phase-09-desktop/01-tauri-scaffold.md  (this substep)

Scope (do ONLY this):
1. Install the Tauri CLI as a prerequisite. Prefer `pnpm add -Dw @tauri-apps/cli` (workspace-root devDep) so `pnpm tauri` works; also ensure `cargo install tauri-cli` is documented as the fallback. Verify the Rust toolchain is present (rustc/cargo — expected 1.94). If rustc/cargo is missing, STOP and report — do not attempt to install Rust.
2. Scaffold apps/desktop as a Tauri V2 app adapted to the monorepo (write files directly to match repo conventions, or use `pnpm tauri init`/`cargo tauri init` against an existing apps/desktop/ and then reconcile to the layout in docs/repository-structure.md — either is fine, but the final files must match this substep's Files list). The frontend is a Vite + React SPA identical in shape to apps/web (mirror apps/web's vite.config.ts, tsconfig.json, eslint.config.mjs, index.html, src/main.tsx, src/App.tsx from Phase 07.1, but extends @starter/tsconfig/tauri.json and has dev/build scripts delegating to `tauri dev`/`tauri build`).
3. apps/desktop/package.json: name "desktop", private true, version "0.0.0". Scripts: dev -> "tauri dev", build -> "tauri build", desktop:dev -> "tauri dev", desktop:build -> "tauri build", typecheck -> "tsc --noEmit", lint -> "eslint .", format:check -> "prettier --check .". devDependencies: vite, @vitejs/plugin-react, react, react-dom, @types/react, @types/react-dom (ALIGN versions to whatever apps/web uses — check apps/web/package.json). Also add @tauri-apps/cli here as a devDep if you prefer per-workspace over root (pick one approach and be consistent; document in the diff). Workspace deps (workspace:*): @starter/tsconfig, @starter/eslint-config. Do NOT add @starter/{theme,ui-core,ui-ribbon,ui-renderer,ui-spec} yet — those land in 09.2.
4. apps/desktop/vite.config.ts: same shape as apps/web/vite.config.ts (defineConfig + @vitejs/plugin-react).
5. apps/desktop/tsconfig.json: extends @starter/tsconfig/tauri.json; include ["src"]. tsconfig.node.json: for vite.config.ts.
6. apps/desktop/eslint.config.mjs: flat config importing @starter/eslint-config/web (frontend is a Vite SPA like apps/web).
7. apps/desktop/index.html + src/main.tsx + src/App.tsx: mirror apps/web's 07.1 placeholder. App has JSDoc. No theme/registry imports yet.
8. apps/desktop/src-tauri/Cargo.toml: Tauri V2 crate manifest. deps: tauri (V2 feature flags as the scaffold recommends), serde, serde_json. [build-dependencies]: tauri-build. [package] name matches the tauri.conf.json productName/identifier. [features] default = [] (Tauri V2 custom-protocol pattern).
9. apps/desktop/src-tauri/tauri.conf.json: minimal V2 config. build.frontendDist = "../dist", build.devUrl = "http://localhost:5173" (the Vite dev server port — confirm it does not collide with apps/web; if it does, pick a distinct port and set it in vite.config.ts server.port too). app.windows: one main window (title "Starter Desktop", sensible default size). bundle: defaults. identifier e.g. "com.starter.desktop". Do NOT over-configure — capabilities/permissions wiring lands in 09.2.
10. apps/desktop/src-tauri/build.rs: `fn main() { tauri_build::build() }`.
11. apps/desktop/src-tauri/src/main.rs: minimal Tauri V2 main — `tauri::Builder::default().run(tauri::generate_context!()).expect("error while running tauri application")`. Add the `#[cfg_attr(mobile, tauri::mobile_entry_point)]` guard if the scaffold emits it. No commands yet.
12. apps/desktop/src-tauri/capabilities/default.json: minimal capability granting the main window the core:default permission set the scaffold emits. 09.2 expands this.
13. Ensure **/target/ is gitignored at the root (add to root .gitignore if missing). Also ignore apps/desktop/dist/.

Conventions:
- JSDoc on all public frontend functions, types, and React component props (including App).
- Rust doc-comments (`///`) on the crate root and main.
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.
- Tauri V2 conventions: capabilities are files in src-tauri/capabilities/, NOT the V1 allowlist in tauri.conf.json. Do not mix V1 and V2 patterns.
- Keep the frontend identical in shape to apps/web — that parity is the point of the phase.

When done, run and report results for:
- pnpm install  (picks up the new workspace + Tauri CLI)
- pnpm --filter desktop typecheck
- pnpm --filter desktop lint
- pnpm --filter desktop format:check
- pnpm --filter desktop build  (Vite frontend build emits dist/ — note: this is NOT `tauri build`; if `build` script is `tauri build`, instead run `pnpm --filter desktop exec vite build` to smoke the frontend, and report that)
- cargo build  (run from apps/desktop/src-tauri/ — must compile)
- pnpm --filter desktop exec tauri dev  (SMOKE ONLY — boot a native window, confirm it shows the placeholder, then kill it. Do not leave it running. If a display/headless environment is unavailable, report that and rely on `cargo build` + `vite build` as the compile-time smoke.)

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm install` succeeds with `apps/desktop` recognised as a workspace and the Tauri CLI available (`pnpm exec tauri --version`).
- `pnpm --filter desktop typecheck` — `tsc --noEmit` passes.
- `pnpm --filter desktop build` (or `pnpm --filter desktop exec vite build`) — the Vite frontend emits `apps/desktop/dist/`.
- `cargo build` (from `apps/desktop/src-tauri/`) — the Rust crate compiles.
- `pnpm --filter desktop lint` and `pnpm --filter desktop format:check` — clean.
- `tauri dev` smoke — boots a native window showing the placeholder `<App>` (skip if headless/no display; note in the report).
- `**/target/` and `apps/desktop/dist/` are gitignored.

## Done criteria

- All listed files exist; `apps/desktop/src-tauri/` is a compilable Rust crate and `apps/desktop/src/` is a buildable Vite + React SPA.
- Tauri CLI is installed and `pnpm exec tauri --version` works.
- Frontend typecheck/lint/format:check green; `cargo build` green.
- `tauri dev` boots a native window (or, in a headless environment, the compile-time smokes pass and the runtime smoke is explicitly deferred to 09.6).
- The desktop frontend mirrors `apps/web`'s 07.1 shape (parity).
- No Node API / Postgres / `@starter/database` imports anywhere in `apps/desktop`.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- The Tauri CLI install/init flow differs from the documented approach (`pnpm tauri init` vs `cargo tauri init` vs writing files by hand) — use whichever the installed Tauri V2 version supports and log the choice.
- Tauri V2's scaffold emits a different `main.rs` / `Cargo.toml` feature-flag shape than expected (e.g. the `custom-protocol` feature moved) — follow the scaffold's emitted files and log.
- The Vite dev server default port (5173) collides with `apps/web` — pick a distinct port for the desktop frontend and set it in both `tauri.conf.json` `build.devUrl` and `vite.config.ts` `server.port`.
- `@starter/tsconfig/tauri.json` does not yet exist (Phase 00.2 may have deferred it) — extend `@starter/tsconfig/web.json` instead and log the alignment.
- Rust toolchain missing — STOP and report; do not attempt to install Rust.
- The runtime `tauri dev` smoke cannot run in a headless environment — rely on `cargo build` + `vite build` and defer the window smoke to 09.6, noting it in the report.
