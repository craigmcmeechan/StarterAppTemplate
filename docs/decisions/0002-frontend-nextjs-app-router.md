# ADR 0002 — Frontend: Next.js App Router

- **Status:** **Superseded** by [0005 — Vite + React for web and Tauri](./0005-vite-plus-react-for-web-and-tauri.md)
- **Date:** 2026-07-07

> **Superseded.** This decision was made before Tauri V2 desktop support was in scope. ADR 0005 replaces Next.js with **Vite + React for both the web and Tauri desktop frontends** for parity with Tauri. The content below is retained for historical context.

## Context

The web frontend (`apps/web`) needs a framework. The template's existing `.gitignore` already carries Next.js-specific entries, signaling prior intent toward Next.js. The frontend must support routing, server-side rendering, and typed calls to the API service, and should consume the shared UI package and shared types.

## Decision

Build the web frontend with **Next.js using the App Router**.

- File-based routing under `apps/web/app/` (layouts, pages, route handlers).
- Server Components and Server Actions are available by default; client components are opt-in via the `"use client"` directive.
- The shared UI package (`@starter/ui`) is added to `transpilePackages` in `next.config.js` so it is compiled by Next.js.
- API calls to `apps/api` are typed via schemas in `@starter/types`.

## Consequences

**Positive**

- One framework covers routing, rendering, and data fetching; no separate routing library.
- Server Components reduce the client JavaScript shipped, and route handlers provide a server-side escape hatch when needed.
- Mature ecosystem, strong deployment options, and alignment with the repo's existing `.gitignore`.

**Negative**

- The App Router's mental model (server vs client components, caching) is a learning curve.
- Next.js is a heavier dependency than a pure-SPA setup; acceptable given the full-stack intent.

## Alternatives considered

- **Vite + React (SPA):** simpler and lighter, but no SSR/route-handlers and a weaker story for server-side work — less suited to a full-stack template that already includes a backend.
- **Remix / Astro:** both viable; Next.js chosen for ecosystem breadth and the existing repo signal. Remix is the closest alternative if a loader/data-mutation model is preferred.
