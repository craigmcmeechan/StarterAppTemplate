# Phase 07 — `apps/web` (Vite + React SPA)

**Goal:** Scaffold `apps/web` as a Vite + React single-page web app that demonstrates **both** hand-written TSX pages **and** a schema-driven page rendered from a JSON `PageSpec` via `<SchemaUI>`. The app wires `ThemeProvider` at the root, imports `@starter/ui-core` and `@starter/ui-ribbon` to self-register components into the renderer registry, exposes a typed API client (using `@starter/types` DTOs) talking to `apps/api` over HTTP, and routes between a TSX page and a schema-driven page. The schema-driven page is the whole point of the template — it proves a screen can be rendered from data, identically to the desktop target.

**Depends on:**

- Phase 01 (`@starter/theme`) — `ThemeProvider` + tokens.
- Phase 02 (`@starter/ui-spec`) — `PageSpec` / `ComponentSpec` Zod schemas.
- Phase 03 (`@starter/ui-renderer`) — registry + `<SchemaUI>`.
- Phase 04 (`@starter/ui-core`) — atomic-design components that self-register.
- Phase 05 (`@starter/ui-ribbon`) — Ribbon components that self-register.
- Phase 06 (`@starter/storybook`) — **optional**; not required to build `apps/web`, but the same component catalogue backs both.
- Phase 00 (`@starter/tsconfig`, `@starter/eslint-config`) — shared tooling.
- **Cross-phase dependency (ordering nuance):** Substep 07.4 (typed API client) depends on `@starter/types` from **Phase 08.3**. If Phase 08 has not landed yet, the implementer **must stub** the DTOs locally in `apps/web/src/api/types.ts`, log a `PLANVARIATIONS.md` entry, and switch to the real `@starter/types` package once Phase 08 ships. The stub fallback is the sanctioned deviation — see 07.4's Variation triggers.

**Scope package:** `apps/web`.

## Substeps

| Substep                                   | Title                                                                  | Status      |
| ----------------------------------------- | ---------------------------------------------------------------------- | ----------- |
| [07.1](./01-app-scaffold.md)              | App scaffold (Vite + React + tsconfig + eslint)                        | not started |
| [07.2](./02-theme-and-registry-wiring.md) | `ThemeProvider` + UI package registry wiring (smoke render a `Button`) | not started |
| [07.3](./03-schemaui-wiring.md)           | `<SchemaUI>` wiring with a sample `PageSpec`                           | not started |
| [07.4](./04-api-client.md)                | Typed API client (`@starter/types` DTOs, `VITE_API_URL`)               | not started |
| [07.5](./05-routing-and-pages.md)         | React Router + sample TSX page + schema-driven page + nav              | not started |
| [07.6](./06-build-e2e.md)                 | `pnpm --filter web build` + Playwright e2e smoke + turbo wiring        | not started |

## Phase test plan (run after 07.6)

- `pnpm --filter web typecheck` passes.
- `pnpm --filter web lint` and `pnpm --filter web format:check` are clean.
- `pnpm --filter web build` succeeds and emits `apps/web/dist/`.
- `pnpm --filter web dev` boots the Vite dev server and serves the app on its configured port without console errors.
- Playwright e2e smoke (`pnpm --filter web e2e`) passes: the app boots, the home (TSX) page renders, the schema-driven page renders its `PageSpec`-composed tree, and navigation between the two works.
- The schema-driven page is rendered **from a `PageSpec` object** via `<SchemaUI spec={pageSpec} registry={registry} />` — not from hand-written TSX mirroring the same tree. (This is the template's headline demonstration.)

## Notes

- **No Next.js.** ADR 0005 supersedes ADR 0002; `apps/web` is a Vite + React SPA. Do not introduce Next.js anywhere in this phase.
- **Router choice:** React Router is the default (see `docs/tech-stack.md`). TanStack Router is an acceptable variation — log it in `PLANVARIATIONS.md` if the implementer switches.
- The registry is populated by the **import side effects** of `@starter/ui-core` and `@starter/ui-ribbon`; `apps/web/src/main.tsx` imports those packages once. The renderer itself (`@starter/ui-renderer`) stays decoupled from any specific component set.
- Substeps commit in order; 07.2 depends on 07.1, 07.3 on 07.2, 07.5 on 07.3 **and** 07.4, 07.6 on 07.5. 07.4 may run in parallel with 07.2/07.3 since it only depends on 07.1 — but its typed surface depends on Phase 08's `@starter/types` (see the cross-phase note above).
