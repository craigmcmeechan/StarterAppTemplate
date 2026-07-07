# ADR 0004 — Shared packages: UI, database, types, config

- **Status:** Locked
- **Date:** 2026-07-07

> **Amended (Tauri + UI library expansion):** The shared-packages set has grown beyond the five listed here. The UI layer is now split into focused packages — `@starter/theme`, `@starter/ui-core`, `@starter/ui-ribbon`, `@starter/ui-spec`, `@starter/ui-renderer`, `@starter/storybook` — documented in [ADR 0007](./0007-ui-component-library-atomic-design.md), [ADR 0008](./0008-schema-driven-ui-renderer-and-spec.md), [ADR 0009](./0009-single-storybook-package.md), and [ADR 0010](./0010-theme-and-design-tokens.md). The original five packages below (`ui`, `database`, `types`, `tsconfig`, `eslint-config`) are retained as the foundational/shared-config set; note that the single `ui` package described below is now decomposed into the theme + ui-core + ui-ribbon + ui-spec + ui-renderer + storybook packages.

## Context

With a monorepo (ADR 0001) containing a frontend (ADR 0002) and a backend (ADR 0003), we must decide what shared code lives in `packages/*` and how it is divided. Good package boundaries maximize reuse, minimize coupling, and respect runtime boundaries (browser vs Node server vs database).

## Decision

Maintain five shared packages, each with a single responsibility:

1. **`@starter/ui`** — React component library. Presentational components styled with Tailwind. Consumed by `apps/web` only.
2. **`@starter/database`** — Prisma schema, generated client, and migrations. Consumed by `apps/api` only (server-side).
3. **`@starter/types`** — Zod schemas for API request/response shapes plus inferred TypeScript types. Consumed by **both** `apps/web` and `apps/api`. The shared contract layer.
4. **`@starter/tsconfig`** — Shared TypeScript config bases (`base`, `next`, `node`, `react-library`). Consumed by every workspace's `tsconfig.json` via `extends`.
5. **`@starter/eslint-config`** — Shared ESLint flat-config presets (Next, Node, React library). Consumed by every workspace.

Dependency rule: apps depend on packages; packages may depend on other packages (`@starter/database` → `@starter/types`; `@starter/ui` optionally → `@starter/types`); **no package depends on an app**.

## Consequences

**Positive**

- UI, data access, and contracts are each in one place — no duplication across apps.
- `@starter/types` as a single source of truth for API shapes means the frontend and backend cannot drift apart silently.
- Server-only code (`@starter/database`) is isolated and never accidentally imported into the browser bundle (enforced further by pnpm's strict workspace linking, ADR 0001).
- Config (`tsconfig`, `eslint`) is centralized, so compiler and lint rules change in one place.

**Negative**

- Five packages is more moving parts than a single `lib/` folder; contributors must learn the boundaries.
- Over-zealous splitting can create churn (e.g. moving a type between `types` and a consuming package). The rule of thumb: keep contracts and cross-boundary code in packages; keep app-specific code in the app.

## Alternatives considered

- **A single shared `packages/shared`:** rejected — mixes browser-safe, server-only, and config code in one package, blurring runtime boundaries and inviting accidental server imports into the client.
- **No shared packages (inline everything per app):** rejected — defeats the purpose of a monorepo and reintroduces duplication.
- **More granular packages (e.g. separate `packages/validators`, `packages/utils`):** deferred — start with five well-scoped packages; split further only when a package grows multiple distinct responsibilities.
