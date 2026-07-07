# ADR 0006 — Tauri V2 desktop support

- **Status:** Locked
- **Date:** 2026-07-07

## Context

The template must be able to produce **desktop applications** as well as web applications. A desktop app needs a native shell, a backend that runs locally, and local persistence. The shared UI component library must render in the desktop shell the same way it renders on the web.

The frontend model is already decided as Vite + React for both targets (ADR 0005), so the desktop question reduces to: which native shell, and what backend/storage for the desktop app.

## Decision

Build desktop apps with **Tauri V2**: a Vite + React frontend bundled into a native window, with a **Rust backend** exposing commands over `invoke()`, and **local SQLite** for persistence.

- `apps/desktop` holds the Vite frontend (`src/`) and the Rust backend (`src-tauri/`).
- The frontend consumes the shared UI packages identically to `apps/web`.
- The Rust backend is the desktop app's backend; it is **not** the same as the web app's `apps/api` (Node + Postgres, ADR 0003). The two backends are separate and documented separately.
- SQLite migrations live in `src-tauri/migrations/`; access is via the Tauri SQL plugin or `sqlx`.
- Tauri V2 capabilities/permissions gate IPC; each frontend-callable command is permitted in `src-tauri/capabilities/`.
- Turbo gains `desktop:dev` → `tauri dev` and `desktop:build` → `tauri build`.

## Consequences

**Positive**

- Small, fast native bundles; Tauri uses the OS webview rather than shipping a Chromium.
- Strong, typed IPC (`invoke`) and a capable Rust backend for local logic and storage.
- The shared UI library works unchanged because the frontend is the same Vite + React SPA model (ADR 0005) with CSS-variable theming (ADR 0010).
- Clear separation: desktop = Rust/SQLite, web = Node/Postgres; each app uses its appropriate backend.

**Negative**

- Two backend stacks to maintain (Node/Prisma for web, Rust for desktop). This is inherent to supporting both targets without forcing one model on the other.
- Tauri/Rust adds a build dependency (Rust toolchain) for anyone building the desktop app; web-only consumers ignore it.
- Capabilities/permissions are an extra step per command — a deliberate security property of Tauri V2, accepted as good practice.

## Alternatives considered

- **Electron:** rejected — larger bundles, ships Chromium; Tauri V2 is lighter and has a better security model.
- **Desktop app reuses the Node API over HTTP (no local DB):** rejected — desktop apps should work offline and use local storage; a remote-API-only desktop app loses the point of a native install.
- **Single backend for both (Rust or Node) shared:** rejected — the web and desktop runtimes and deployment models differ enough that forcing one backend creates friction; documenting two patterns is cleaner.
