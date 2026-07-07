# Phase 07 — web · Substep 07.3 — `<SchemaUI>` wiring with a sample `PageSpec`

**Status:** not started
**Depends on:** 07.2, 03.6, 02.5
**Scope package:** `apps/web`

## Goal

Wire `<SchemaUI>` from `@starter/ui-renderer` and render a sample `PageSpec` (a small page composing `ui-core` components with slots) through it. The `PageSpec` is data — a TS object (or JSON) — and `<SchemaUI spec={pageSpec} registry={registry} />` resolves each node against the registry populated in 07.2, validates props, fills slots, and renders. This proves the schema-driven path end-to-end inside `apps/web` and is the template's headline feature. Routing comes in 07.5; here the schema page is rendered directly inside `App` (or a temporary route-less component).

## Files

- `apps/web/src/pages/schema-page.ts` — exports `schemaPageSpec`: a `PageSpec` object (validated by `@starter/ui-spec`'s `PageSpec` Zod schema at module load or in a test) composing at least two registered `ui-core` components with a slot relationship (e.g. a `Card`/`PageLayout` containing a `Button` and `Text`). Use components that actually exist in `@starter/ui-core` — pick by what Phase 04 shipped.
- `apps/web/src/pages/SchemaPage.tsx` — React component that renders `<SchemaUI spec={schemaPageSpec} registry={registry} />`. The `registry` is the one re-exported by `@starter/ui-renderer` (populated by the side-effect imports in `main.tsx`). JSDoc on the component.
- `apps/web/src/SchemaPage.test.tsx` — Vitest + Testing Library test asserting the schema-driven page renders the expected text/roles from the `PageSpec` (e.g. the `Button`'s label and a `Text` value appear in the DOM).
- `apps/web/src/App.tsx` — render `<SchemaPage />` alongside the existing smoke `Button` (keep both visible so the orchestrator can see the schema-driven tree at runtime).

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/schema-driven-ui.md  (PageSpec shape, registry, <SchemaUI> rendering algorithm, worked example)
- docs/architecture.md  (ui-renderer depends only on ui-spec; registry populated by importing ui-core/ui-ribbon)
- docs/repository-structure.md  (apps/web/src/pages/ folder)
- docs/implementation-plan/phase-07-web/03-schemaui-wiring.md  (this substep)

Scope (do ONLY this):
1. Create apps/web/src/pages/schema-page.ts exporting `schemaPageSpec` — a PageSpec object (per docs/schema-driven-ui.md's PageNode shape) that composes at least TWO registered @starter/ui-core components with a slot relationship (e.g. a layout/card component whose slot contains a Button + Text). Pick component names that ACTUALLY exist in @starter/ui-core — inspect the package's exports to confirm registry ids. Do not invent components.
2. Validate schemaPageSpec against @starter/ui-spec's PageSpec Zod schema at module load (or in the test) — `PageSpecSchema.parse(schemaPageSpec)` — so an invalid spec fails fast.
3. Create apps/web/src/pages/SchemaPage.tsx: a React component (JSDoc'd) that renders <SchemaUI spec={schemaPageSpec} registry={registry} />. Import { SchemaUI, registry } from '@starter/ui-renderer'. The registry is already populated by main.tsx's side-effect imports — do NOT re-import ui-core/ui-ribbon here.
4. Add apps/web/src/SchemaPage.test.tsx asserting the schema-driven page renders the expected content (the Button label and a Text value from the spec appear in the rendered DOM).
5. Update apps/web/src/App.tsx to render <SchemaPage /> alongside the existing smoke Button (both visible).

Conventions:
- JSDoc on all public functions, types, and React component props (SchemaPage, schemaPageSpec).
- The PageSpec must be DATA — no functions inside it. Event handlers, if any, must use the declarative `on` shape from docs/schema-driven-ui.md (v1 minimal: { type: 'navigate', to } etc.) resolved against an app-supplied handler map. If you don't need events, omit `on` entirely.
- TypeScript strict; no `any` without justification.
- Do NOT add routing in this substep — that is 07.5. SchemaPage is rendered directly.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for web — SchemaPage.test.tsx must pass)
- pnpm --filter web lint
- pnpm --filter web format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter web typecheck` passes.
- `pnpm vitest run` for `web` — `SchemaPage.test.tsx` passes: the `PageSpec`-composed tree renders the expected text/roles.
- `PageSpecSchema.parse(schemaPageSpec)` does not throw (spec is valid against `@starter/ui-spec`).
- `pnpm --filter web lint` — no errors.
- `pnpm --filter web format:check` — affected files formatted.
- Runtime smoke: `pnpm --filter web dev` shows the schema-driven tree alongside the smoke `Button`.

## Done criteria

- `schema-page.ts` exports a `PageSpec` validated against `@starter/ui-spec`.
- `<SchemaPage>` renders via `<SchemaUI spec={pageSpec} registry={registry} />` — the page is data-driven, not hand-written TSX mirroring the same tree.
- `SchemaPage.test.tsx` green; typecheck/lint/format:check clean.
- No routing introduced yet.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- The `@starter/ui-core` components shipped by Phase 04 don't include a layout/card component with slots — pick whatever slot-bearing pair the package actually exposes and log the substitution.
- `@starter/ui-renderer`'s `SchemaUI` API differs from `docs/schema-driven-ui.md` (e.g. takes `spec` only and reads the registry from context) — follow the actual API and log.
- The `registry` export isn't re-exported from `@starter/ui-renderer` (Phase 03 chose a different surface) — import it from wherever Phase 03 actually exposes it and log.
