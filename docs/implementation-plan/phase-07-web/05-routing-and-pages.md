# Phase 07 — web · Substep 07.5 — Routing + sample pages

**Status:** not started
**Depends on:** 07.3, 07.4
**Scope package:** `apps/web`

## Goal

Add React Router and two sample pages: one **hand-written TSX** page and one **schema-driven** page (the `SchemaPage` from 07.3, now mounted on a route). A small nav lets the user switch between them. The TSX page demonstrates the "during transition" path (direct component usage); the schema-driven page demonstrates the recommended end state (`<SchemaUI>` from a `PageSpec`). This substep is what makes `apps/web` a demonstrable SPA: it shows both authoring modes side by side, wired to the API client from 07.4 (e.g. the TSX page calls `getHealth()` and renders the result).

## Files

- `apps/web/package.json` — add dep `react-router-dom` (version consistent with the React pin).
- `apps/web/src/main.tsx` — wrap `<App />` in `<BrowserRouter>` (or `RouterProvider` if using the data-router API — pick one and be consistent).
- `apps/web/src/App.tsx` — replace the placeholder content with a small layout: a `<nav>` with two `<Link>`s (Home/TSX page, Schema page) and an `<Outlet>` (or `<Routes>`) rendering the routed pages. Remove the 07.2 smoke `Button` and the 07.3 inline `<SchemaPage>` (SchemaPage now lives on its route).
- `apps/web/src/pages/HomePage.tsx` — hand-written TSX page. Uses `ui-core` components directly (e.g. `Button`, `Text`) and calls the API client (`createApiClient({ baseUrl: import.meta.env.VITE_API_URL }).getHealth()`) in a `useEffect`, rendering the result. JSDoc on the component.
- `apps/web/src/pages/SchemaPage.tsx` — moved/updated from 07.3; rendered on the `/schema` route. Stays data-driven: `<SchemaUI spec={schemaPageSpec} registry={registry} />`.
- `apps/web/src/router.ts` (or inline in `App.tsx`) — route definitions (`/` → HomePage, `/schema` → SchemaPage).
- `apps/web/src/App.test.tsx` — update the test to assert the nav renders both links and the default route shows the HomePage content. (Use `MemoryRouter` in tests.)

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/architecture.md  (apps/web is a Vite + React SPA; Next.js is DROPPED — do NOT use Next.js)
- docs/schema-driven-ui.md  ("How apps use it": import UI packages once, author screens as PageSpec, mount <SchemaUI>; both TSX and schema-driven are supported, schema-driven is the recommended end state)
- docs/repository-structure.md  (apps/web/src/pages/)
- docs/tech-stack.md  (React Router is the default router)
- docs/implementation-plan/phase-07-web/05-routing-and-pages.md  (this substep)

Scope (do ONLY this):
1. Add react-router-dom to apps/web/package.json (version matching the React pin). pnpm install.
2. In apps/web/src/main.tsx, wrap <App /> in <BrowserRouter> (keep the @starter/ui-core / @starter/ui-ribbon side-effect imports and React.StrictMode).
3. Rewrite apps/web/src/App.tsx to a small layout: a <nav> with two <Link>s (to "/" and "/schema") and a <Routes> (or <Outlet> via RouterProvider) rendering the routed pages. Remove the 07.2 smoke Button and the 07.3 inline SchemaPage — SchemaPage now lives on its route.
4. Create apps/web/src/pages/HomePage.tsx — a HAND-WRITTEN TSX page that imports @starter/ui-core components directly (e.g. Button, Text, a heading) and calls the API client from 07.4 (createApiClient({ baseUrl: import.meta.env.VITE_API_URL }).getHealth()) in a useEffect, rendering the response (or an error/loading state). JSDoc on the component.
5. Move apps/web/src/pages/SchemaPage.tsx (from 07.3) so it renders on the /schema route — keep it data-driven via <SchemaUI spec={schemaPageSpec} registry={registry} />. Do NOT turn it into hand-written TSX; the whole point is that it stays a PageSpec.
6. Define routes (apps/web/src/router.ts or inline in App.tsx): "/" -> HomePage, "/schema" -> SchemaPage.
7. Update apps/web/src/App.test.tsx to use MemoryRouter and assert both nav links render and the default route shows HomePage content. Keep the 07.2 theme/registry assertions if they still apply.

Conventions:
- JSDoc on all public functions, types, and React component props (HomePage, SchemaPage, App).
- React Router conventions: use the stable API (Routes/Route or RouterProvider — pick one, be consistent). Use <Link> not <a>.
- TypeScript strict; no `any` without justification.
- The schema-driven page must remain data-driven (PageSpec + <SchemaUI>). The TSX page demonstrates direct component usage. The two modes coexisting is the demonstration.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for web — App.test.tsx and SchemaPage.test.tsx must pass)
- pnpm --filter web lint
- pnpm --filter web format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly.
```

## Test plan

- `pnpm --filter web typecheck` passes.
- `pnpm vitest run` for `web` — `App.test.tsx` (nav + default route) and `SchemaPage.test.tsx` (schema-driven render) both pass.
- `pnpm --filter web lint` — no errors.
- `pnpm --filter web format:check` — affected files formatted.
- Runtime smoke: `pnpm --filter web dev` — `/` shows the TSX HomePage (and attempts the health call), `/schema` shows the schema-driven page, nav links switch between them.

## Done criteria

- React Router wired; two routes (`/`, `/schema`).
- `HomePage` is hand-written TSX using `ui-core` components directly and calling the API client.
- `SchemaPage` is data-driven via `<SchemaUI spec={schemaPageSpec} registry={registry} />` — NOT hand-written TSX.
- Nav links render and navigate correctly.
- Tests green; typecheck/lint/format:check clean.
- No Next.js anywhere.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- React Router's latest API has shifted (e.g. `RouterProvider` vs `BrowserRouter`/`Routes`) — pick the documented stable API and log only if it forced a structural change.
- The 07.4 API client was stubbed (Phase 08 `@starter/types` not landed) — `HomePage` still calls `getHealth()` against the stub DTO; the call shape may be simplified. Log if you had to weaken the typed surface.
- TanStack Router is preferred by the maintainer — switching is a sanctioned variation but MUST be logged in `PLANVARIATIONS.md` (the plan's default is React Router).
