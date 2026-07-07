# Project Overview

## What is StarterAppTemplate?

StarterAppTemplate is a **reusable starter template** for quickly developing future applications from a shared codebase. It is not a single product — it is a template repository you clone when you want to start a new app with a sensible, opinionated foundation already in place.

Each app the template produces is **either**:

- a **web application** (`apps/web` — Vite + React SPA), or
- a **Tauri V2 desktop application** (`apps/desktop` — Vite + React frontend + Rust backend).

Both app types share the same **React UI component library** (built on Atomic Design), the same **theme system**, the same **schema-driven UI renderer**, and the same **Storybook catalog**. The shared layer is what makes it a template.

## Purpose

- **Remove boilerplate setup.** A new project starts with a working monorepo, UI library, theme, schema-driven renderer, Storybook, lint/format, testing, and CI — not as week-one chores.
- **Make UI the shared core.** A React component library (atomic design) is the centerpiece, consumed identically by web and desktop apps.
- **Make UI data, not code.** The end goal is that app screens are built from **JSON page specs** via a renderer, rather than hand-written TSX per page — UI as a versionable, swappable specification.
- **Support web and desktop from one template.** Vite + React for both targets (Tauri V2 for desktop) so the shared UI layer works unchanged.

## Intended use

1. Clone the repository.
2. Rename the root package, the `@starter/*` scope, and the workspaces to suit the new product.
3. Pick your app type(s): keep `apps/web` (web), `apps/desktop` (Tauri desktop), or both; remove the ones you don't need.
4. Keep or de-scope `apps/api` (web backend) if your app is desktop-only.
5. Build UI either with components directly (TSX) or via `<SchemaUI spec={pageSpec} />` for schema-driven pages (the recommended end state).
6. Run `pnpm install` and `pnpm dev` — Turborepo orchestrates all running apps.

## Scope (what the template provides)

- A Turborepo + pnpm monorepo with `apps/` and `packages/` workspaces.
- **Apps:** `apps/web` (Vite + React), `apps/desktop` (Tauri V2: Vite + React + Rust + SQLite), `apps/api` (Node API + Postgres, web backend).
- **UI layer:** `@starter/theme`, `@starter/ui-core` (atomic-design components), `@starter/ui-ribbon` (OnlyOffice-style ribbon), `@starter/ui-spec` (component + page spec schemas), `@starter/ui-renderer` (registry + `<SchemaUI>`), `@starter/storybook` (single catalog).
- **Foundations:** `@starter/database`, `@starter/types`, `@starter/tsconfig`, `@starter/eslint-config`.
- Cross-cutting tooling: TypeScript, ESLint, Prettier, Vitest + Testing Library, Playwright, Storybook, GitHub Actions CI.

## Non-goals (what the template deliberately does not provide)

- **Business logic or domain features.** The template ships the UI library and app shells, not a product.
- **Authentication, billing, or other horizontal services.** Opinionated; left to each project.
- **Next.js / SSR.** Dropped in favour of Vite + React for Tauri parity (see [ADR 0005](./decisions/0005-vite-plus-react-for-web-and-tauri.md)). If you need SSR, this template is the wrong starting point.
- **A locked backend framework/ORM.** The architecture commits to "web Node API + Postgres / desktop Rust + SQLite"; the specific web framework (Hono/Fastify) and ORM (Prisma/Drizzle) are recommended defaults to confirm per project (see [tech-stack.md](./tech-stack.md)).

## Target audience

- Developers starting a new full-stack or desktop TypeScript application who want a fast, consistent starting point.
- Teams building tool-like apps (dashboards, editors — the OnlyOffice-ribbon direction signals document/editor-style UIs) where a rich shared component library and schema-driven UI pay off.
- Anyone who wants UI defined as data (JSON page specs) rather than per-page TSX.

## Where to go next

- [architecture.md](./architecture.md) — monorepo topology, the shared UI layer, schema-driven UI flow, split backends.
- [ui-library.md](./ui-library.md) — the component library: atomic design, per-component folder pattern, the `ComponentSpec` contract.
- [schema-driven-ui.md](./schema-driven-ui.md) — building UI from JSON specs.
- [theming.md](./theming.md) — the theme system.
- [storybook.md](./storybook.md) — the single Storybook catalog.
- [desktop-tauri.md](./desktop-tauri.md) — Tauri V2 desktop apps.
- [tech-stack.md](./tech-stack.md) — the full technology list, by layer.
- [repository-structure.md](./repository-structure.md) — the concrete folder layout.
- [decisions/](./decisions/) — the rationale behind each major choice.
