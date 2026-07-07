# Desktop Apps (Tauri V2)

StarterAppTemplate produces apps that are either web applications (`apps/web`) or **Tauri V2 desktop applications** (`apps/desktop`). A Tauri app is a Vite + React SPA frontend bundled into a native window, with a Rust backend. Both app types share the same UI component library, renderer, and theme — only the shell and backend differ.

This document covers the desktop app's structure, its Rust + SQLite backend, how it consumes the shared packages, and its dev/build tasks. See [architecture.md](./architecture.md) for where it sits in the monorepo and [tech-stack.md](./tech-stack.md) for the tool versions.

## Structure

```
apps/desktop/
├── src/                  # Vite + React frontend (consumes UI lib + renderer + theme)
│   ├── main.tsx
│   ├── App.tsx
│   ├── pages/            # PageSpecs or TSX screens
│   └── lib/              # Tauri invoke() wrappers + helpers
├── src-tauri/
│   ├── src/              # Rust: commands, state, error types
│   ├── Cargo.toml        # Rust deps (tauri, tauri-plugin-sql, serde, sqlx/...)
│   ├── tauri.conf.json   # app identity, window, bundle, frontend dev URL
│   ├── capabilities/     # Tauri V2 capability/permission files
│   └── migrations/       # SQLite migrations (Tauri SQL plugin / sqlx)
├── vite.config.ts        # Vite config for the frontend
├── index.html
├── tsconfig.json         # extends @starter/tsconfig (web/vite base)
├── eslint.config.mjs     # extends @starter/eslint-config
└── package.json          # scripts: dev → tauri dev, build → tauri build
```

The frontend (`apps/desktop/src/`) is a normal Vite + React app; it consumes `@starter/theme`, `@starter/ui-core`, `@starter/ui-ribbon`, `@starter/ui-renderer`, and `@starter/ui-spec` exactly as `apps/web` does. The Rust backend lives in `src-tauri/`.

## Frontend ↔ Rust bridge

The frontend calls the Rust backend through Tauri's IPC — the `invoke()` API — rather than HTTP. Wrappers live in `src/lib/`:

```ts
// apps/desktop/src/lib/tauri.ts
import { invoke } from '@tauri-apps/api/core';

export const db = {
  listItems: () => invoke<Item[]>('list_items'),
  upsertItem: (item: Item) => invoke<Item>('upsert_item', { item }),
};
```

Request/response shapes shared with any web counterpart use `@starter/types` where applicable, but the desktop app's primary backend is the Rust layer, not `apps/api`.

## Rust backend + SQLite

Tauri V2 commands are plain Rust functions exposed via `#[tauri::command]`. State (including the DB connection) is managed with Tauri's state container.

```rust
// src-tauri/src/commands.rs
use tauri::State;
use crate::db::Db;

#[tauri::command]
pub fn list_items(db: State<'_, Db>) -> Result<Vec<Item>, String> {
    db.list_items().map_err(|e| e.to_string())
}
```

- **Database:** local **SQLite**, accessed via the **Tauri SQL plugin** (`tauri-plugin-sql`) or `sqlx`. Migrations live in `src-tauri/migrations/` and run on startup.
- **This is distinct from the web backend.** The web app uses `apps/api` (Node + Prisma/Drizzle + Postgres); the desktop app uses Rust + SQLite. The two backends are documented separately (see [ADR 0006](./decisions/0006-tauri-v2-desktop-support.md) and [ADR 0003](./decisions/0003-backend-node-api-with-database.md)).

## Capabilities & permissions (Tauri V2)

Tauri V2 secures IPC through **capabilities** — files in `src-tauri/capabilities/` that declare which windows may invoke which commands and plugins. Each command the frontend calls must be permitted in a capability file. The template ships a minimal capability granting the main window access to the app's own commands + the SQL plugin; new commands require a capability entry.

## Consuming the shared packages

The desktop frontend imports the same packages as the web app:

```ts
// apps/desktop/src/main.tsx
import '@starter/ui-core'; // populate the renderer registry
import '@starter/ui-ribbon';
import { ThemeProvider } from '@starter/theme';
import { SchemaUI } from '@starter/ui-renderer';
import { registry } from '@starter/ui-core';
import './pages'; // PageSpecs
```

Because the UI library uses CSS-variable theming (see [theming.md](./theming.md)) and Vite + React (the same model as the web app — see [architecture.md](./architecture.md)), components render identically in the desktop webview.

## Dev & build (Turborepo)

```bash
pnpm dev          # turbo run dev → runs apps/web, apps/api, AND apps/desktop (tauri dev)
pnpm desktop:dev  # just the desktop app: tauri dev (Vite frontend + native window)
pnpm desktop:build# tauri build → native installer/bundle per tauri.conf.json
```

`turbo.json` adds `desktop:dev` (long-running, not cached) and `desktop:build` (cached). During `tauri dev`, Tauri starts the Vite dev server (configured in `tauri.conf.json` → `build.devUrl`) and loads it in a native window.

## Differences from the web app

| Concern     | `apps/web`                                         | `apps/desktop`                         |
| ----------- | -------------------------------------------------- | -------------------------------------- |
| Frontend    | Vite + React SPA                                   | Vite + React SPA (same)                |
| Backend     | `apps/api` (Node + Postgres) over HTTP             | Rust commands over `invoke()` + SQLite |
| Build       | Static/hosted SPA                                  | Native bundle via `tauri build`        |
| Persistence | Server-side (Postgres)                             | Local SQLite                           |
| IPC         | `fetch` to `apps/api` (typed via `@starter/types`) | `invoke()` to Rust                     |
| Shared      | UI library, renderer, theme, ui-spec — identical   | identical                              |

The shared layer (UI library, renderer, theme, spec) is what makes the template a template: the same component and the same `PageSpec` render on both targets.

## Related

- [architecture.md](./architecture.md) — monorepo topology and the web-vs-desktop split.
- [ADR 0006 — Tauri V2 desktop support](./decisions/0006-tauri-v2-desktop-support.md)
- [ADR 0005 — Vite + React for web and Tauri](./decisions/0005-vite-plus-react-for-web-and-tauri.md)
