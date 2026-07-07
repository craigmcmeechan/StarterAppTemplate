# StarterAppTemplate — Documentation

This folder documents the **architecture and technology map** for StarterAppTemplate, a reusable starter template for building apps that are either **web applications** (Vite + React) or **Tauri V2 desktop applications**, sharing a **React UI component library** (Atomic Design) and a **schema-driven UI** system. The docs are the blueprint for a future scaffolding step — no application code exists in the repository yet.

## What's here

| Document                                             | What it covers                                                                                       |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [project-overview.md](./project-overview.md)         | What the template is, its purpose, scope, non-goals, audience.                                       |
| [architecture.md](./architecture.md)                 | Monorepo topology, the shared UI layer, schema-driven UI flow, split backends, Turbo/pnpm.           |
| [ui-library.md](./ui-library.md)                     | The UI component library: Atomic Design, per-component folder pattern, the `ComponentSpec` contract. |
| [schema-driven-ui.md](./schema-driven-ui.md)         | Building UI from JSON: `ComponentSpec` vs `PageSpec`, registry, `<SchemaUI>` renderer, versioning.   |
| [theming.md](./theming.md)                           | Design tokens (CSS variables), `ThemeProvider`/context, light/dark/custom themes.                    |
| [storybook.md](./storybook.md)                       | The single Storybook catalog aggregating all UI-package stories.                                     |
| [desktop-tauri.md](./desktop-tauri.md)               | Tauri V2 desktop app: Vite+React frontend, Rust + SQLite backend.                                    |
| [tech-stack.md](./tech-stack.md)                     | The full technology list by layer, marked locked or recommended default.                             |
| [repository-structure.md](./repository-structure.md) | The concrete folder layout and key files per workspace/package.                                      |
| [decisions/](./decisions/)                           | Architecture Decision Records (ADRs) — the rationale behind each choice.                             |

## Suggested reading order

1. **[project-overview.md](./project-overview.md)** — what this is and is not.
2. **[architecture.md](./architecture.md)** — how it fits together.
3. **[ui-library.md](./ui-library.md)** → **[schema-driven-ui.md](./schema-driven-ui.md)** — the component library and the JSON-driven UI goal.
4. **[theming.md](./theming.md)** → **[storybook.md](./storybook.md)** → **[desktop-tauri.md](./desktop-tauri.md)** — the supporting systems.
5. **[tech-stack.md](./tech-stack.md)** → **[repository-structure.md](./repository-structure.md)** — the concrete tech and layout.
6. **[decisions/](./decisions/)** — the _why_, when you need it.

## Decision records (ADRs)

- [0001 — Monorepo with Turborepo and pnpm](./decisions/0001-monorepo-with-turborepo-and-pnpm.md)
- [0002 — Frontend: Next.js App Router](./decisions/0002-frontend-nextjs-app-router.md) _(superseded by 0005)_
- [0003 — Backend: Node API with database (web backend)](./decisions/0003-backend-node-api-with-database.md)
- [0004 — Shared packages: UI, database, types, config](./decisions/0004-shared-packages-ui-database-types-config.md)
- [0005 — Vite + React for web and Tauri](./decisions/0005-vite-plus-react-for-web-and-tauri.md) _(supersedes 0002)_
- [0006 — Tauri V2 desktop support](./decisions/0006-tauri-v2-desktop-support.md)
- [0007 — UI component library: Atomic Design](./decisions/0007-ui-component-library-atomic-design.md)
- [0008 — Schema-driven UI renderer and spec](./decisions/0008-schema-driven-ui-renderer-and-spec.md)
- [0009 — Single Storybook package](./decisions/0009-single-storybook-package.md)
- [0010 — Theme and design tokens](./decisions/0010-theme-and-design-tokens.md)

## Locked vs to-confirm

**Locked decisions** (reflected exactly throughout):

- Monorepo managed by **Turborepo** + **pnpm**.
- Frontends: **Vite + React** for both web and Tauri desktop (Next.js dropped — ADR 0005).
- Desktop: **Tauri V2** with a **Rust + SQLite** backend.
- Web backend: **Node API** + Postgres (framework/ORM are defaults below).
- UI library: **Atomic Design**, per-component folders, a typed **`ComponentSpec`** as source of truth.
- Schema-driven UI via **`@starter/ui-spec`** + **`@starter/ui-renderer`**.
- Single **`@starter/storybook`** aggregating all UI-package stories.
- Theming via **CSS variables** + `ThemeProvider`.

**Recommended defaults to confirm before scaffolding** (⚠️ in [tech-stack.md](./tech-stack.md), with alternatives noted): web framework (Hono/Fastify), ORM (Prisma/Drizzle), database (Postgres), styling (Tailwind), testing (Vitest/Playwright), CI (GitHub Actions), runtime (Node 20 LTS). Each lists its alternative.
