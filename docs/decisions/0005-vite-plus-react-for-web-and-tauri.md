# ADR 0005 — Vite + React for web and Tauri

- **Status:** Locked · **Supersedes** [0002](./0002-frontend-nextjs-app-router.md)
- **Date:** 2026-07-07

## Context

ADR 0002 chose Next.js (App Router) for the web frontend. Since then the template's scope expanded to support **Tauri V2 desktop apps** in addition to web apps. Tauri desktop frontends are bundler-based SPAs; Next.js's server features (SSR, server components, route handlers) do not run inside a Tauri webview. Using Next.js for web and Vite for desktop would mean two different frontend models and two ways to consume the shared UI library, reducing the "one template, one model" benefit.

The goal is maximum parity between the web and desktop frontends so the shared UI component library, the schema-driven renderer, and the theme system all work the same way on both targets.

## Decision

Use **Vite + React for both the web app (`apps/web`) and the Tauri desktop frontend (`apps/desktop/src/`)**.

- Both frontends are client-rendered SPAs built with Vite.
- Next.js is dropped. This **supersedes ADR 0002**.
- The shared UI library (`@starter/ui-core`, `@starter/ui-ribbon`), the renderer (`@starter/ui-renderer`), the spec (`@starter/ui-spec`), and the theme (`@starter/theme`) are consumed identically by both.
- The web app calls the Node API (`apps/api`) over HTTP; the desktop app calls Rust commands over Tauri `invoke()` (see [ADR 0006](./0006-tauri-v2-desktop-support.md)).

## Consequences

**Positive**

- One frontend model for both targets; the shared layer has a single consumer contract.
- Tauri integration is native — Tauri expects a bundler-driven frontend, and Vite is the default.
- Simpler mental model: no SSR, no server/client component split, no Next.js caching semantics.
- Smaller, faster deploys for the web app (static SPA) and an easy path to host anywhere.

**Negative**

- We lose Next.js's server-side rendering, server components, and route handlers. For this template (a UI-library-centric starter that builds UI from JSON specs and runs either as a web SPA or a desktop app), SSR is not a priority.
- SEO and first-paint performance for content-heavy public sites would need a different choice; acceptable trade-off for a starter whose products are app-like (dashboards/tools), which aligns with the OnlyOffice-ribbon direction.

## Alternatives considered

- **Next.js (web) + Vite (desktop):** rejected — two frontend models, two consumption patterns for the shared library; more template complexity and more ways for the two frontends to drift.
- **Next.js static export (`output: 'export'`) for both:** rejected — keeps Next.js's routing but loses the server features that were the main reason to choose Next.js, and adds Next.js build constraints on the Tauri frontend for little benefit over plain Vite.
- **Keep Next.js, drop Tauri:** rejected — Tauri desktop support is an explicit requirement.
