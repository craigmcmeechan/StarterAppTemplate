# Phase 06 — storybook · Substep 06.4 — Custom docs page (spec-derived props/slots/events/defaults/themeKeys)

**Status:** not started
**Depends on:** 06.3
**Scope package:** `@starter/storybook`

## Goal

Create a **custom Storybook docs page** — a React component used as the docs template — that reads each story's component `ComponentSpec` (via a parameter, e.g. `spec` on the story / `componentMeta`, or a `spec` field on the story's `parameters`) and renders its **props** (name / type / required / default), **slots**, **events**, **defaults**, and **themeKeys** as documentation tables. The docs are **generated from the spec** — the single source of truth — so Storybook documentation cannot drift from the components (no hand-written prop tables). Wire the docs page into `parameters.docs.page` (or the Storybook 8 equivalent) so every tagged component's docs tab renders the spec-derived tables. Add a small test/story that verifies the docs page renders for a sample `ui-core` component (e.g. `Button`). Done = opening a component's docs tab in Storybook shows the spec-derived props/slots/events/defaults/themeKeys tables, populated from that component's `ComponentSpec`.

## Files

- `packages/storybook/.storybook/CustomDocsPage.tsx` — the custom docs template component. Reads the active component's `ComponentSpec` (from `parameters.spec`, `componentMeta`, or the story's attached spec — pick the convention that matches how `ui-core`/`ui-ribbon` expose their `*.spec.ts` to Storybook; if a convention doesn't exist yet, define one: a `spec` parameter on each story pointing at the component's `ComponentSpec`). Renders, from the spec: a summary/header, a **props table** (iterate the Zod `props` schema → name / inferred type / required / default), the **slots** list, the **events** list, the **defaults** map, and the **themeKeys** list. Use Storybook's `ArgsTable` / `DocBlock` components where appropriate, or plain tables styled via `@starter/theme` tokens.
- `packages/storybook/.storybook/preview.tsx` — wire `parameters.docs.page` to `CustomDocsPage` (extend the preview object added in 06.3; do not remove the theme decorator). (If the Storybook 8 API uses a separate `parameters.docs.page` per framework, follow that.)
- `packages/storybook/.storybook/CustomDocsPage.test.tsx` — a Vitest + Testing Library test (or a Storybook play test / `*.stories.tsx` smoke) that renders `CustomDocsPage` for a sample `ui-core` `ComponentSpec` (e.g. `buttonSpec`) and asserts the props/slots/events/defaults/themeKeys tables are present. If a Vitest setup is not yet wired for `@starter/storybook`, a CSF story with a `play` function asserting the docs page renders is acceptable (the runtime smoke is the gate).
- `packages/storybook/.storybook/Docs.stories.tsx` (optional) — a sample story exercising the docs page, so 06.5 can assert it renders in the live catalog.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/storybook.md  (Docs derive from ComponentSpec section — props/slots/events/defaults/themeKeys)
- docs/schema-driven-ui.md  (ComponentSpec fields: name, level, package, category, summary, component,
  props (Zod), slots, events, defaults, themeKeys, version)
- docs/ui-library.md  (the per-component *.spec.ts contract — what each component exports)
- docs/theming.md  (themeKeys are design tokens consumed; documented in the spec)
- docs/implementation-plan/phase-06-storybook/04-custom-docs-page.md  (this substep)

Scope (do ONLY this):
1. Create packages/storybook/.storybook/CustomDocsPage.tsx:
   - A React component used as the Storybook docs template (parameters.docs.page).
   - Reads the current component's ComponentSpec. Establish the convention for how a story exposes
     its spec: a `spec` parameter on the story/CSF meta (e.g. `parameters: { spec: buttonSpec }`)
     is the recommended convention — document this at the top of the file in JSDoc so Phase 04/05
     stories can adopt it. If ui-core/ui-ribbon stories already set a parameter, use that one.
   - Render from the spec: summary header, props table (iterate the Zod `props` schema's keys →
     name / inferred type (z.infer or a stringified type) / required / default), slots list,
     events list, defaults map, themeKeys list.
   - Use Storybook DocBlock components (ArgsTable, Description, Canvas, Primary) where helpful,
     OR plain tables styled with @starter/theme tokens. The props table MUST come from the spec,
     NOT from Storybook's auto-derived argTypes (so docs stay in sync with the ComponentSpec).
2. Wire the docs page into packages/storybook/.storybook/preview.tsx:
   - Set parameters.docs.page = CustomDocsPage (extend the preview from 06.3; keep the theme
     decorator and theme switcher intact).
3. Add a test that verifies the docs page renders for a sample ui-core component:
   - Either packages/storybook/.storybook/CustomDocsPage.test.tsx (Vitest + Testing Library) IF
     @starter/storybook has a Vitest config (it likely doesn't — Storybook packages usually don't),
     OR a Docs.stories.tsx with a `play` function that asserts the docs page renders the props/
     slots/events/defaults/themeKeys for a sample spec (buttonSpec). Prefer the play-function story
     so the assertion runs in Storybook's runtime (06.5 smoke covers it).

Conventions:
- JSDoc on CustomDocsPage and any exported helpers/types. Document the `spec` parameter convention.
- TypeScript strict; no `any` without justification. The Zod schema introspection may need typed
  helpers — add them with JSDoc.
- The docs page is spec-derived: NO hand-written prop tables. If a field isn't in the spec, it isn't
  shown. (This is the whole point — docs cannot drift from components.)
- ONE catalog — the docs page applies to every story from every UI package via the global preview.

When done, run and report results for:
- pnpm -r typecheck
- pnpm lint
- pnpm format:check
- If you added a Vitest test: pnpm vitest run for @starter/storybook. If a Vitest config is not
  present, note that and rely on the Docs.stories.tsx play function + 06.5 runtime smoke.

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any
deviation from the plan with a one-line reason. If you deviated, say so explicitly so the
orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/storybook` (CustomDocsPage typechecks; Zod introspection helpers are typed; `parameters.docs.page` assignment is valid).
- `pnpm lint` passes on the new files.
- `pnpm format:check` passes.
- **Docs-page smoke:** `pnpm --filter @starter/storybook storybook` boots; opening a sample `ui-core` component's **Docs** tab renders the `CustomDocsPage` with the props/slots/events/defaults/themeKeys tables populated from that component's `ComponentSpec` (e.g. for `Button`: the props table lists `variant`, `size`, `loading`, `disabled`, etc., with types/required/defaults from `buttonSpec.props`; `themeKeys` lists the tokens `Button` consumes). The table content matches the spec — not Storybook's auto-derived argTypes.
- **Test/play:** the `Docs.stories.tsx` `play` function (or Vitest test, if added) asserts the docs page renders the props table, slots, events, defaults, and themeKeys for a sample spec and passes (in the 06.5 runtime smoke, or via Vitest if configured).

## Done criteria

- `packages/storybook/.storybook/CustomDocsPage.tsx` exists and renders props/slots/events/defaults/themeKeys from a `ComponentSpec`.
- The convention for how a story exposes its `spec` (e.g. `parameters.spec`) is documented in JSDoc at the top of the file.
- `preview.tsx` wires `parameters.docs.page` to `CustomDocsPage` (the 06.3 theme decorator + switcher remain intact).
- A test or `play`-function story asserts the docs page renders for a sample `ui-core` spec.
- typecheck / lint / format:check green; the live Storybook docs tab shows spec-derived tables for a sample component.
- No hand-written prop tables — all docs content comes from the `ComponentSpec`.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- The Zod `props` schema in `ComponentSpec` is hard to introspect for a props table (e.g. it's a `z.object` vs. a refined schema) — add typed Zod-introspection helpers (with JSDoc) and log if the shape differs from `docs/schema-driven-ui.md`.
- `ui-core`/`ui-ribbon` stories don't yet set a `spec` parameter (Phase 04/05 stories may not expose it) — define the `parameters.spec` convention here, document it, and note that Phase 04/05 stories need to adopt it (a follow-up; the docs page falls back gracefully when `spec` is absent, e.g. renders "No ComponentSpec attached").
- Storybook 8's `parameters.docs.page` API differs (e.g. it's `docs.page` under a framework-specific key) — use the real 8.x API and log.
- A Vitest config is required for `@starter/storybook` to run component tests — adding one is a deviation (Storybook packages usually don't ship Vitest); prefer the `play`-function story and log if you add Vitest instead.
