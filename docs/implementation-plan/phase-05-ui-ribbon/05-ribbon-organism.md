# Phase 05 — ui-ribbon · Substep 05.5 — `Ribbon` organism + `RibbonContext`

**Status:** not started
**Depends on:** 05.4
**Scope package:** `@starter/ui-ribbon`

## Goal

Implement the `Ribbon` organism (the placeholder/stub from 05.2 is now replaced by the real implementation): a data-driven ribbon that renders a tabs header (`RibbonTab` per tab, wrapped in a `role="tablist"`) and the active tab's groups (`RibbonGroup` per group), driven entirely by the `RibbonSpec` data model from 05.2. A `RibbonContext` provides the active-tab state and an `onAction(controlId)` callback to descendants, so controls dispatch actions through one channel. The organism owns tab switching (internal state seeded from `defaultTabId` or the first tab) and forwards control clicks to `onAction`. This substep also fills in the remaining per-component files for the `Ribbon` folder (`Ribbon.tsx`, `ribbon.css`, `Ribbon.test.tsx`, `Ribbon.stories.tsx`, `index.ts`) and `Ribbon.spec.ts` is updated to reference the real component (replacing the 05.2 stub/cast). Tests assert tab switching and action dispatch; `Ribbon.spec.ts` references the data model from 05.2.

## Files

- `packages/ui-ribbon/src/organisms/ribbon/Ribbon.tsx` — real implementation. Validates `props.spec` against `ribbonSpecSchema` (dev throws on invalid), holds active-tab state, renders `RibbonTab`s in a `role="tablist"` header + the active tab's `RibbonGroup`s, wraps everything in `RibbonContext.Provider`. JSDoc on the component and props.
- `packages/ui-ribbon/src/organisms/ribbon/RibbonContext.tsx` — `RibbonContext` + `useRibbonContext()` exposing `{ activeTabId, setActiveTabId, onAction }`. JSDoc.
- `packages/ui-ribbon/src/organisms/ribbon/ribbon.css` — ribbon layout (tabs header row, active group panel); tokens via `var(--*)`.
- `packages/ui-ribbon/src/organisms/ribbon/Ribbon.test.tsx` — renders tabs/groups/controls from a sample `RibbonSpec`; clicking a tab header switches the active group; clicking a control calls `onAction` with the control's `id`; invalid `spec` throws in dev; axe pass on the rendered ribbon.
- `packages/ui-ribbon/src/organisms/ribbon/Ribbon.stories.tsx` — CSF 3: default ribbon (sample spec), ribbon with disabled controls, dark-theme.
- `packages/ui-ribbon/src/organisms/ribbon/index.ts` — barrel: `Ribbon`, `RibbonProps`, `ribbonSpec`, `RibbonContext`, `useRibbonContext`.
- `packages/ui-ribbon/src/organisms/ribbon/Ribbon.spec.ts` — update the 05.2 spec so `component` references the real `Ribbon` (remove the stub/cast); otherwise unchanged.
- `packages/ui-ribbon/src/organisms/ribbon/types.ts` — unchanged from 05.2 (`RibbonProps`); confirm consistency with the spec props schema.
- (Remove the temporary `Ribbon.tsx` stub from 05.2 — it is replaced by the real implementation here.)

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-ribbon src/organisms/ribbon/ folder)
- docs/ui-library.md  (organisms hold state/data; compose molecules+atoms; per-component folder pattern; ComponentSpec contract; token consumption via var(--*))
- docs/schema-driven-ui.md  (props validated against the ComponentSpec Zod schema — dev throws on invalid, prod applies defaults/drops invalid; declarative events)
- docs/architecture.md  (ui-ribbon ─► ui-core; data-driven ribbon)
- docs/implementation-plan/phase-05-ui-ribbon/02-data-model.md  (RibbonSpec schema + RibbonProps)
- docs/implementation-plan/phase-05-ui-ribbon/04-ribbon-molecules.md  (RibbonTab / RibbonGroup to compose)
- docs/implementation-plan/phase-05-ui-ribbon/05-ribbon-organism.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-ribbon/src/organisms/ribbon/RibbonContext.tsx:
   - A RibbonContext with { activeTabId: string; setActiveTabId: (id: string) => void; onAction: (controlId: string) => void }.
   - useRibbonContext() hook that throws if used outside the provider. JSDoc on the context, hook, and type.
2. Replace the 05.2 Ribbon.tsx stub with the real implementation at
   packages/ui-ribbon/src/organisms/ribbon/Ribbon.tsx:
   - Validate props.spec against ribbonSpecSchema (from ../../data-model) — in dev, throw a clear error on
     invalid; in prod, fall back to defaults / drop invalid (keep behaviour aligned with schema-driven-ui.md).
   - Hold active-tab state seeded from props.defaultTabId ?? props.spec.tabs[0].id.
   - Render a tabs header with role="tablist" containing a RibbonTab (from ../../molecules/ribbon-tab) per
     tab, passing active = (tab.id === activeTabId) and onClick = () => setActiveTabId(tab.id).
   - Render the active tab's groups as RibbonGroup (from ../../molecules/ribbon-group), passing onAction =
     props.onAction.
   - Wrap the whole ribbon in RibbonContext.Provider with the active-tab state + onAction. JSDoc on Ribbon
     and RibbonProps.
3. Create packages/ui-ribbon/src/organisms/ribbon/ribbon.css: ribbon layout (tabs header row, active group
   panel); tokens via var(--*). No hard-coded colors/sizes.
4. Create packages/ui-ribbon/src/organisms/ribbon/Ribbon.test.tsx:
   - Render a sample RibbonSpec with >= 2 tabs and >= 2 groups/controls; assert the first tab's groups are
     visible.
   - Click a different tab header → the active group switches (the new tab's groups are visible).
   - Click a control → onAction is called with that control's id.
   - A disabled control does not dispatch onAction.
   - Invalid spec (e.g. empty tabs) throws in dev.
   - axe pass on the rendered ribbon (tablist/tab semantics, no violations).
5. Create packages/ui-ribbon/src/organisms/ribbon/Ribbon.stories.tsx: CSF 3 — default ribbon (sample spec),
   ribbon with disabled controls, dark-theme.
6. Create packages/ui-ribbon/src/organisms/ribbon/index.ts barrel: export Ribbon, RibbonProps, ribbonSpec,
   RibbonContext, useRibbonContext.
7. Update packages/ui-ribbon/src/organisms/ribbon/Ribbon.spec.ts: replace the 05.2 stub/cast for `component`
   with the real Ribbon import; keep the rest of the spec unchanged (name, level, package, props schema,
   events, themeKeys, version).

Conventions:
- JSDoc on all public functions, types, and React component props.
- Per-component folder pattern from docs/ui-library.md (the Ribbon folder now has the full file set).
- Organism composes molecules (RibbonTab, RibbonGroup) — do NOT re-implement their internals.
- Token consumption via var(--*) — no hard-coded colors/sizes.
- The Ribbon is data-driven: it renders from props.spec (RibbonSpec), not from slot children.
- ComponentSpec via defineComponentSpec; props schema is ribbonSpecSchema (no drift with RibbonProps).
- Stories are aggregated by @starter/storybook in Phase 06 — no Storybook config here.
- TypeScript strict; no `any` without justification.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-ribbon — Ribbon.test.tsx must pass; earlier atom/molecule tests must
  still pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed — expect Ribbon.tsx, RibbonContext.tsx,
ribbon.css, Ribbon.test.tsx, Ribbon.stories.tsx, index.ts, and Ribbon.spec.ts updated), test results, and
any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator
can log a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/ui-ribbon` (organism, context, spec, and molecule reuse all typecheck).
- `pnpm vitest run` for `@starter/ui-ribbon` passes:
  - `Ribbon.test.tsx`: a sample multi-tab `RibbonSpec` renders the first tab's groups/controls; clicking another tab header switches the active group; clicking a control calls `onAction` with the control's `id`; `disabled` controls do not dispatch; an invalid `spec` throws in dev; axe reports no violations.
  - Earlier atom (05.3) and molecule (05.4) tests still pass.
- `pnpm lint` passes on `packages/ui-ribbon`.
- `pnpm format:check` passes on `packages/ui-ribbon`.

## Done criteria

- The `Ribbon` folder has the full per-component file set; the 05.2 stub is replaced by the real `Ribbon.tsx`.
- `Ribbon` renders from `props.spec` (`RibbonSpec`) — tabs header (`RibbonTab`s in `role="tablist"`) + active tab's `RibbonGroup`s.
- `RibbonContext` exposes `activeTabId`/`setActiveTabId`/`onAction`; `useRibbonContext` throws outside the provider.
- Tab switching works (internal state seeded from `defaultTabId` or first tab).
- `Ribbon.spec.ts` references the real `Ribbon` component (no stub/cast); its `props` schema is `ribbonSpecSchema`.
- Tests green; lint/format clean; earlier atom/molecule tests still pass.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The 05.2 `RibbonSpec` schema may have evolved (e.g. a `visible` flag on tabs/groups, a `defaultTabId` placement change) — adapt the organism to the current schema and log; if structural, flag for the review sub-agent.
- Dev-vs-prod validation behaviour from Phase 03 (`schema-driven-ui.md`) may require a shared helper — import it from `@starter/ui-renderer`/`@starter/ui-spec` if available; otherwise implement locally and log.
- `RibbonContext` may be overkill if the molecule props already thread `onAction` through directly — keep the context only if it reduces prop drilling; if molecules can accept `onAction` directly without it, simplify and log.
- axe may require `role="tablist"`/`role="tabpanel"` pairing and `aria-controls` ids — add the ids/roles and log.
- The 05.2 stub's `component` cast may not need removing if 05.2 already used a real stub file — just overwrite the stub and update the spec import; log.
