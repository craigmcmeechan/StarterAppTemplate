# Architecture

This document maps the high-level architecture of the StarterAppTemplate monorepo: the apps it produces, the shared packages, how they depend on each other, the schema-driven UI flow, and the build/dev pipeline. For the concrete folder layout see [repository-structure.md](./repository-structure.md); for the technologies see [tech-stack.md](./tech-stack.md).

## What the template produces

StarterAppTemplate is a **starter template** that produces apps which are either:

- a **web application** (`apps/web` — Vite + React SPA), or
- a **Tauri V2 desktop application** (`apps/desktop` — Vite + React frontend + Rust backend).

Both app types share a **React UI component library** (Atomic Design), a **theme system**, a **schema-driven UI renderer**, and a **single Storybook catalog**. The shared layer is what makes it a template: the same components and the same JSON page specs render on both targets.

## Monorepo topology

A Turborepo + pnpm monorepo with two kinds of workspace (see [ADR 0001](./decisions/0001-monorepo-with-turborepo-and-pnpm.md)):

- **`apps/*` — deployable applications.** `apps/web` (web SPA), `apps/desktop` (Tauri desktop app), `apps/api` (Node API for the web app).
- **`packages/*` — consumable libraries.** UI packages (`theme`, `ui-core`, `ui-ribbon`, `ui-spec`, `ui-renderer`, `storybook`), and the foundational packages (`database`, `types`, `tsconfig`, `eslint-config`).

### Dependency direction

Dependencies flow **one way**: apps depend on packages; packages do not depend on apps. UI packages depend only on lower-or-equal layers:

```
ui-ribbon ─► ui-core ─► theme
                    └► ui-spec
ui-renderer ─► ui-spec
storybook ─► ui-core, ui-ribbon, theme, ui-spec
```

This keeps packages reusable and deployable independently and prevents circular coupling.

### Workspace dependency graph

```
apps/web ─► theme, ui-core, ui-ribbon, ui-renderer, ui-spec, types, tsconfig, eslint-config  ──HTTP──► apps/api
apps/desktop (Vite) ─► theme, ui-core, ui-ribbon, ui-renderer, ui-spec, tsconfig, eslint-config
apps/desktop (Rust) ─► SQLite (Rust crates; no JS deps)
apps/api ─► database, types, tsconfig, eslint-config

ui-ribbon ─► ui-core, theme, ui-spec
ui-core   ─► theme, ui-spec
ui-renderer ─► ui-spec        (registry populated by ui-core/ui-ribbon importing it)
storybook  ─► theme, ui-core, ui-ribbon, ui-spec
database   ─► types
```

## The shared UI layer

The centerpiece is the shared UI layer, consumed identically by `apps/web` and `apps/desktop`:

- **`@starter/theme`** — design tokens (CSS variables), global CSS, `ThemeProvider` + context. ([theming.md](./theming.md))
- **`@starter/ui-core`** — generic atomic-design components. ([ui-library.md](./ui-library.md))
- **`@starter/ui-ribbon`** — Ribbon UI (OnlyOffice-style). ([ui-library.md](./ui-library.md))
- **`@starter/ui-spec`** — Zod schemas for `ComponentSpec` + `PageSpec`. ([schema-driven-ui.md](./schema-driven-ui.md))
- **`@starter/ui-renderer`** — registry + `<SchemaUI>` renderer. ([schema-driven-ui.md](./schema-driven-ui.md))
- **`@starter/storybook`** — single Storybook catalog. ([storybook.md](./storybook.md))

Every component lives in its own folder and exports a typed `ComponentSpec`; the renderer's registry reads those specs; apps render screens from `PageSpec` JSON via `<SchemaUI>`. Full details in [ui-library.md](./ui-library.md) and [schema-driven-ui.md](./schema-driven-ui.md).

## Schema-driven UI flow

```
  ComponentSpec (per component)        PageSpec (per screen)
        │                                     │
        ▼                                     ▼
  registry (ui-renderer)  ◄── imports ──  apps (JSON / TS page specs)
        │                                     │
        └──────────► <SchemaUI spec={pageSpec} registry={...} />
                            │
                            ▼
                    React tree (web or Tauri)
```

1. Each component exports a `ComponentSpec` (props schema, slots, events, defaults, theme keys) validated by `@starter/ui-spec`.
2. `ui-core` and `ui-ribbon` self-register with `@starter/ui-renderer`'s registry on import.
3. Apps define screens as `PageSpec` and mount `<SchemaUI spec={pageSpec} registry={registry} />`.
4. The renderer resolves each node to a registered component, validates props, fills slots, attaches declarative events, and renders — identically on web and Tauri.

## Backends: two patterns

| Target                   | Backend                                               | Storage                        | IPC                              |
| ------------------------ | ----------------------------------------------------- | ------------------------------ | -------------------------------- |
| Web (`apps/web`)         | `apps/api` — Node API (Hono/Fastify + Prisma/Drizzle) | Postgres (`@starter/database`) | HTTP, typed via `@starter/types` |
| Desktop (`apps/desktop`) | Rust commands in `src-tauri/`                         | Local SQLite                   | Tauri `invoke()`                 |

The web and desktop backends are **separate patterns** documented separately: [ADR 0003](./decisions/0003-backend-node-api-with-database.md) (web) and [ADR 0006](./decisions/0006-tauri-v2-desktop-support.md) (desktop). `@starter/database` is web-only; the desktop app does not import it.

## Runtime boundaries

| Boundary           | Runtime                                         | Notes                               |
| ------------------ | ----------------------------------------------- | ----------------------------------- |
| Browser            | Vite + React client bundle (`apps/web`)         | Shared UI + renderer.               |
| Desktop webview    | Vite + React client bundle (`apps/desktop/src`) | Same shared UI + renderer.          |
| Node server        | `apps/api`                                      | Web backend (Hono/Fastify).         |
| Native (Rust)      | `apps/desktop/src-tauri`                        | Tauri commands + SQLite.            |
| Database (web)     | Postgres                                        | Via `@starter/database`.            |
| Database (desktop) | SQLite                                          | Via Rust (Tauri SQL plugin / sqlx). |

## Turborepo

`turbo.json` declares the task pipeline with inter-task dependencies (`build` depends on `^build`; `lint`/`typecheck`/`test` analogous). Key tasks:

- `dev` (long-running, not cached) — runs `apps/web`, `apps/api`, and `apps/desktop` (`tauri dev`) together.
- `build`, `lint`, `test`, `typecheck` — across all workspaces, cached by content hash (local + optional remote cache).
- `desktop:dev` → `tauri dev`; `desktop:build` → `tauri build`.
- `storybook` (long-running) and `build-storybook` (cached) — `@starter/storybook`.

Root scripts delegate to Turbo (`pnpm dev` → `turbo run dev`, etc.).

## pnpm workspaces

`pnpm-workspace.yaml` globs `apps/*` and `packages/*`; a single `pnpm-lock.yaml` lives at the root. pnpm's symlinked `node_modules` **enforces the dependency direction**: a workspace can only import what it declares, so accidental cross-workspace imports fail fast. Local workspaces are referenced via `workspace:*` (e.g. `"@starter/ui-core": "workspace:*"`). An `.npmrc` controls hoisting.

## Related decisions

- [0001 — Monorepo with Turborepo and pnpm](./decisions/0001-monorepo-with-turborepo-and-pnpm.md)
- [0002 — Frontend: Next.js App Router](./decisions/0002-frontend-nextjs-app-router.md) _(superseded)_
- [0005 — Vite + React for web and Tauri](./decisions/0005-vite-plus-react-for-web-and-tauri.md)
- [0006 — Tauri V2 desktop support](./decisions/0006-tauri-v2-desktop-support.md)
- [0007 — UI component library: Atomic Design](./decisions/0007-ui-component-library-atomic-design.md)
- [0008 — Schema-driven UI renderer and spec](./decisions/0008-schema-driven-ui-renderer-and-spec.md)
- [0010 — Theme and design tokens](./decisions/0010-theme-and-design-tokens.md)
