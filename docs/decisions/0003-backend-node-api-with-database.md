# ADR 0003 — Backend: Node API with database (web backend)

- **Status:** Locked (architecture) · Recommended defaults flagged below
- **Date:** 2026-07-07

> **Scope note (added after Tauri expansion):** This ADR covers the **web app's backend only** (`apps/api` + Postgres). The **Tauri desktop app** has its own backend — Rust commands over `invoke()` with local SQLite — documented in [ADR 0006](./0006-tauri-v2-desktop-support.md). The two backends are separate; this ADR does not apply to the desktop target.

## Context

The template needs a backend. The frontend is Next.js, which _can_ host server logic via route handlers and Server Actions, but a template that includes a dedicated API service and a database gives a clearer separation of concerns and a more realistic full-stack starting point.

## Decision

Provide a **standalone Node.js API service in `apps/api`** backed by a **relational database (Postgres)** accessed through an **ORM**. The API shares request/response contracts with the frontend via `@starter/types`.

The _architecture_ is locked; the specific framework, ORM, and database are recommended defaults to confirm per project:

- **Web framework:** Hono _(alternative: Fastify)_.
- **ORM:** Prisma _(alternative: Drizzle)_.
- **Database:** Postgres _(alternative: MySQL / SQLite for local-only)_.

## Consequences

**Positive**

- Clear boundary: the API owns data access and business logic; the web app stays a presentation/routing layer.
- Shared types (`@starter/types`) keep the client and server in sync without hand-maintained interfaces.
- Keeping the ORM schema and client in `@starter/database` (a package) gives a single home for migrations and lets the data model be tested independently.
- Hono is lightweight and TypeScript-first; Prisma gives generated typed clients and migration tooling.

**Negative**

- Two deployables (web + api) instead of one — more deployment surface than a Next.js-only backend.
- The framework/ORM defaults are opinionated; projects that prefer Fastify or Drizzle must swap them, though the architecture is unaffected by the swap.

## Alternatives considered

- **Next.js route handlers / Server Actions only (no separate API):** simpler, one deployable — rejected because the template's stated scope includes a backend service and a database layer, and a dedicated API makes that boundary explicit.
- **Fastify over Hono:** viable and more mature; Hono chosen as default for its lighter footprint and TS-first DX. Fastify remains the documented alternative.
- **Drizzle over Prisma:** viable and lighter/SQL-first; Prisma chosen as default for richer DX and migration tooling. Drizzle remains the documented alternative.
