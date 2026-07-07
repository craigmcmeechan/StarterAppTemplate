# Tech Stack

The technology map for StarterAppTemplate, organised by layer. Each row lists the technology, the workspace(s) it belongs to, its role, and a short rationale. The **Status** column marks **locked** decisions (🔒) and **recommended defaults** (⚠️ — confirm or swap; alternatives in _italics_).

## Monorepo & runtime tooling

| Technology     | Workspace(s)             | Role                                      | Rationale                                                                            | Status                |
| -------------- | ------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------ | --------------------- |
| Turborepo      | root                     | Task runner, build orchestration, caching | Runs build/lint/test across workspaces with a dependency-aware pipeline and caching. | 🔒 Locked             |
| pnpm           | root                     | Package manager, workspace linking        | Fast, disk-efficient, enforces workspace dependency boundaries.                      | 🔒 Locked             |
| Node.js 20 LTS | root                     | JS runtime (apps/api, tooling)            | Current LTS.                                                                         | ⚠️ Default (_18 LTS_) |
| TypeScript     | all workspaces           | Type system                               | Shared language across frontend, backend, packages.                                  | 🔒 Locked             |
| Rust toolchain | `apps/desktop/src-tauri` | Desktop backend language                  | Required by Tauri V2.                                                                | 🔒 Locked             |

## Frontends — `apps/web` and `apps/desktop/src` (shared model)

Both frontends are Vite + React SPAs so the shared UI library renders identically on both targets (see [ADR 0005](./decisions/0005-vite-plus-react-for-web-and-tauri.md)).

| Technology           | Workspace(s)                                | Role                         | Rationale                                             | Status                     |
| -------------------- | ------------------------------------------- | ---------------------------- | ----------------------------------------------------- | -------------------------- |
| Vite                 | `apps/web`, `apps/desktop/src`              | Frontend bundler/dev server  | Fast dev server; Tauri's expected frontend toolchain. | 🔒 Locked                  |
| React                | `apps/web`, `apps/desktop/src`, UI packages | UI library                   | Pairs with Vite; shared across web and Tauri.         | 🔒 Locked                  |
| Tailwind CSS         | `apps/web`, UI packages                     | Styling utilities (optional) | Composes with the CSS-variable token system.          | ⚠️ Default (_CSS Modules_) |
| ESLint (flat config) | all workspaces                              | Linting                      | Shares config from `@starter/eslint-config`.          | ⚠️ Default (_Biome_)       |
| Prettier             | all workspaces                              | Formatting                   | Consistent style.                                     | ⚠️ Default (_Biome_)       |

> Next.js was previously chosen (ADR 0002) and is **superseded** by Vite + React (ADR 0005) for Tauri parity.

## Tauri desktop — `apps/desktop`

| Technology              | Workspace(s)             | Role                   | Rationale                                                             | Status                      |
| ----------------------- | ------------------------ | ---------------------- | --------------------------------------------------------------------- | --------------------------- |
| Tauri V2                | `apps/desktop`           | Desktop app shell      | Lightweight native shell using the OS webview; strong security model. | 🔒 Locked                   |
| Rust                    | `apps/desktop/src-tauri` | Desktop backend        | Tauri commands; local logic + storage.                                | 🔒 Locked                   |
| SQLite                  | `apps/desktop/src-tauri` | Local desktop storage  | Embedded, offline-capable.                                            | 🔒 Locked                   |
| Tauri SQL plugin / sqlx | `apps/desktop/src-tauri` | DB access + migrations | SQLite access and migrations from Rust.                               | ⚠️ Default (_raw rusqlite_) |
| `@tauri-apps/api`       | `apps/desktop/src`       | IPC (`invoke`)         | Frontend→Rust bridge.                                                 | 🔒 Locked                   |

## Backend — `apps/api` (web backend only)

| Technology       | Workspace(s)                                 | Role                      | Rationale                                                              | Status                 |
| ---------------- | -------------------------------------------- | ------------------------- | ---------------------------------------------------------------------- | ---------------------- |
| Node API service | `apps/api`                                   | Web HTTP backend          | Distinct from the desktop Rust backend; shared types with the web app. | 🔒 Locked              |
| Hono             | `apps/api`                                   | Web framework             | Lightweight, TS-first.                                                 | ⚠️ Default (_Fastify_) |
| Prisma           | `@starter/database` (consumed by `apps/api`) | ORM + schema + migrations | Rich DX, generated typed client, migrations.                           | ⚠️ Default (_Drizzle_) |
| Postgres         | `apps/api` (via `@starter/database`)         | Relational DB             | Reliable, widely hosted.                                               | ⚠️ Default (_MySQL_)   |
| Zod              | `@starter/types`, `@starter/ui-spec`         | Schema validation         | API DTOs + UI specs; single source of truth for types.                 | ⚠️ Default (_Valibot_) |

## UI packages — `packages/*`

| Package                | Role                                                                              | Key tech                             | Status    |
| ---------------------- | --------------------------------------------------------------------------------- | ------------------------------------ | --------- |
| `@starter/theme`       | Design tokens (CSS variables), global CSS, `ThemeProvider` + context + `useTheme` | CSS custom properties, React context | 🔒 Locked |
| `@starter/ui-core`     | Generic atomic-design components (atoms/molecules/organisms/templates)            | React, CSS variables                 | 🔒 Locked |
| `@starter/ui-ribbon`   | Ribbon UI (OnlyOffice-style), atomic design                                       | React, reuses `ui-core`              | 🔒 Locked |
| `@starter/ui-spec`     | Zod schemas for `ComponentSpec` + `PageSpec` + inferred types                     | Zod, TypeScript                      | 🔒 Locked |
| `@starter/ui-renderer` | Component registry + `<SchemaUI>` renderer                                        | React, `ui-spec`                     | 🔒 Locked |
| `@starter/storybook`   | Single Storybook catalog aggregating all UI-package stories                       | Storybook 8 (Vite builder)           | 🔒 Locked |

## Foundational packages — `packages/*`

| Package                  | Role                                                                     | Status                                                 |
| ------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------ |
| `@starter/database`      | Prisma schema + generated client + migrations (web backend only)         | 🔒 Locked (existence) · ⚠️ Default (Prisma vs Drizzle) |
| `@starter/types`         | Shared API DTOs (web↔api contract) via Zod                               | 🔒 Locked                                              |
| `@starter/tsconfig`      | Shared TypeScript config bases (`web`, `node`, `react-library`, `tauri`) | 🔒 Locked                                              |
| `@starter/eslint-config` | Shared ESLint flat-config presets                                        | 🔒 Locked                                              |

## Dev tooling & quality

| Technology          | Workspace(s)         | Role                          | Rationale                              | Status                  |
| ------------------- | -------------------- | ----------------------------- | -------------------------------------- | ----------------------- |
| Vitest              | all workspaces       | Unit/integration testing      | Fast, Vite-native.                     | ⚠️ Default (_Jest_)     |
| Testing Library     | UI packages          | Component interaction tests   | Pairs with Vitest.                     | ⚠️ Default              |
| Playwright          | `apps/web` (e2e)     | End-to-end testing            | Browser automation.                    | ⚠️ Default (_Cypress_)  |
| Storybook 8         | `@starter/storybook` | Component catalog + a11y/docs | CSF 3, Vite builder.                   | 🔒 Locked               |
| axe (addon + tests) | Storybook, UI tests  | Accessibility checks          | Catch a11y regressions.                | ⚠️ Default              |
| GitHub Actions      | `.github/workflows/` | CI                            | Runs Turbo pipeline with remote cache. | ⚠️ Default (_other CI_) |
| Husky + lint-staged | root (optional)      | Pre-commit hooks              | Lint/format staged files.              | ⚠️ Optional             |

## Versioning note

Exact versions are pinned at scaffolding time in each workspace's `package.json` and the root `pnpm-lock.yaml` (and `Cargo.toml` for Rust). This document records the _choices_; the lockfiles/Cargo are the source of truth for exact versions.
