# Phase 05 — ui-ribbon · Substep 05.4 — Ribbon molecules (`RibbonGroup`, `RibbonTab`)

**Status:** not started
**Depends on:** 05.3
**Scope package:** `@starter/ui-ribbon`

## Goal

Create the two ribbon molecules, each in its own per-component folder with the full file set:

- **`RibbonGroup`** — a labelled cluster of controls (a `RibbonGroup` from the data model: `id`/`label`/`controls`). Composes the `RibbonButton`/`RibbonIcon` atoms from 05.3 (choosing which based on each control's `type`) plus `@starter/ui-core` `Label` for the group label, and forwards `onAction(controlId)` to each control. Presentational + maps a `RibbonGroup` data node to controls.
- **`RibbonTab`** — a tab label with an active state (renders the tab header for one `RibbonTab` of the data model: `id`/`label`). Composes `@starter/ui-core` `Text` for the label and surfaces an `active` boolean + `onClick` for the organism to switch tabs.

Both export a `ComponentSpec` (level `molecule`, package `@starter/ui-ribbon`) via `defineComponentSpec`. These molecules depend only on atoms (the 05.3 ribbon atoms + `ui-core` atoms) — the lower-only dependency rule from `docs/ui-library.md`.

## Files

- `packages/ui-ribbon/src/molecules/ribbon-group/index.ts` — barrel: `RibbonGroup`, `RibbonGroupProps`, `ribbonGroupSpec`.
- `packages/ui-ribbon/src/molecules/ribbon-group/RibbonGroup.tsx` — renders the group `Label` (from `@starter/ui-core`) + maps `controls` to `RibbonButton`/`RibbonIcon` by `control.type`; forwards `onAction`. JSDoc.
- `packages/ui-ribbon/src/molecules/ribbon-group/ribbon-group.css` — group cluster spacing/sizing; tokens via `var(--*)`.
- `packages/ui-ribbon/src/molecules/ribbon-group/types.ts` — `RibbonGroupProps` (`group: RibbonGroup` from the 05.2 data model, `onAction?: (controlId: string) => void`); Zod schema `ribbonGroupPropsSchema` consistent with it.
- `packages/ui-ribbon/src/molecules/ribbon-group/RibbonGroup.test.tsx` — renders the label and each control; clicking a control calls `onAction` with that control's `id`; disabled controls do not dispatch; axe pass.
- `packages/ui-ribbon/src/molecules/ribbon-group/RibbonGroup.stories.tsx` — CSF 3: default group, group with mixed control types, group with a disabled control, dark-theme.
- `packages/ui-ribbon/src/molecules/ribbon-group/RibbonGroup.spec.ts` — `ribbonGroupSpec` via `defineComponentSpec`: `name: 'RibbonGroup'`, `level: 'molecule'`, `package: '@starter/ui-ribbon'`, `category: 'navigation'`, `props: ribbonGroupPropsSchema`, `events: ['onAction']`, `themeKeys: [...]`, `version: 1`.
- `packages/ui-ribbon/src/molecules/ribbon-tab/index.ts` — barrel (same shape).
- `packages/ui-ribbon/src/molecules/ribbon-tab/RibbonTab.tsx` — renders `@starter/ui-core` `Text` for the tab label with an `active` state (aria-selected + active class) and `onClick`. JSDoc.
- `packages/ui-ribbon/src/molecules/ribbon-tab/ribbon-tab.css` — tab header sizing + active/inactive styling; tokens via `var(--*)`.
- `packages/ui-ribbon/src/molecules/ribbon-tab/types.ts` — `RibbonTabProps` (`tab: RibbonTab` from the 05.2 data model, `active?: boolean`, `onClick?: () => void`); Zod schema `ribbonTabPropsSchema`.
- `packages/ui-ribbon/src/molecules/ribbon-tab/RibbonTab.test.tsx` — renders the label; `active` applies the active class/aria-selected; click calls `onClick`; axe pass.
- `packages/ui-ribbon/src/molecules/ribbon-tab/RibbonTab.stories.tsx` — CSF 3: inactive, active, dark-theme.
- `packages/ui-ribbon/src/molecules/ribbon-tab/RibbonTab.spec.ts` — `ribbonTabSpec` via `defineComponentSpec`: `name: 'RibbonTab'`, `level: 'molecule'`, `package: '@starter/ui-ribbon'`, `category: 'navigation'`, `props: ribbonTabPropsSchema`, `events: ['onClick']`, `themeKeys: [...]`, `version: 1`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-ribbon src/molecules/ layout)
- docs/ui-library.md  (per-component folder pattern; molecules compose atoms; lower-only dependency rule; ComponentSpec contract; token consumption via var(--*))
- docs/schema-driven-ui.md  (defineComponentSpec; props schema; events)
- docs/architecture.md  (ui-ribbon ─► ui-core; reuse atoms)
- docs/implementation-plan/phase-05-ui-ribbon/02-data-model.md  (RibbonGroup / RibbonTab data model types to consume)
- docs/implementation-plan/phase-05-ui-ribbon/03-ribbon-atoms.md  (RibbonButton / RibbonIcon to compose)
- docs/implementation-plan/phase-05-ui-ribbon/04-ribbon-molecules.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-ribbon/src/molecules/ribbon-group/ with the full per-component file set:
   - index.ts: barrel re-exporting RibbonGroup, RibbonGroupProps, ribbonGroupSpec.
   - types.ts: RibbonGroupProps { group: RibbonGroup (from ../../data-model); onAction?: (controlId: string) => void }
     + ribbonGroupPropsSchema (Zod). JSDoc on all.
   - RibbonGroup.tsx: renders the group Label via @starter/ui-core Label; maps group.controls to
     RibbonButton (when control.type === 'button') or RibbonIcon (when control.type === 'icon') from
     ../../atoms/ribbon-{button,icon}; passes control.id/label/icon/disabled and onAction through. JSDoc.
   - ribbon-group.css: group cluster spacing/sizing; tokens via var(--*).
   - RibbonGroup.test.tsx: renders the group label and each control; clicking a control calls onAction
     with that control's id; disabled controls do not dispatch; axe pass.
   - RibbonGroup.stories.tsx: CSF 3 — default group, mixed control types, a disabled control, dark-theme.
   - RibbonGroup.spec.ts: ribbonGroupSpec via defineComponentSpec — name 'RibbonGroup', level 'molecule',
     package '@starter/ui-ribbon', category 'navigation', props ribbonGroupPropsSchema, events ['onAction'],
     themeKeys [...], version 1.
2. Create packages/ui-ribbon/src/molecules/ribbon-tab/ with the full per-component file set:
   - index.ts: barrel re-exporting RibbonTab, RibbonTabProps, ribbonTabSpec.
   - types.ts: RibbonTabProps { tab: RibbonTab (from ../../data-model); active?: boolean; onClick?: () => void }
     + ribbonTabPropsSchema (Zod). JSDoc on all.
   - RibbonTab.tsx: renders the tab label via @starter/ui-core Text; applies an active class +
     aria-selected={active}; onClick forwarded. JSDoc.
   - ribbon-tab.css: tab header sizing + active/inactive styling; tokens via var(--*).
   - RibbonTab.test.tsx: renders the label; active applies active class + aria-selected; click calls onClick;
     axe pass (role=tab semantics).
   - RibbonTab.stories.tsx: CSF 3 — inactive, active, dark-theme.
   - RibbonTab.spec.ts: ribbonTabSpec via defineComponentSpec — name 'RibbonTab', level 'molecule',
     package '@starter/ui-ribbon', category 'navigation', props ribbonTabPropsSchema, events ['onClick'],
     themeKeys [...], version 1.

Conventions:
- JSDoc on all public functions, types, and React component props.
- Per-component folder pattern from docs/ui-library.md (one folder per component).
- Molecules compose atoms — RibbonGroup composes RibbonButton/RibbonIcon + ui-core Label; RibbonTab
  composes ui-core Text. Do NOT re-implement atom styling.
- Token consumption via var(--*) — no hard-coded colors/sizes.
- ComponentSpec via defineComponentSpec; props TS types are z.infer of the schemas (no drift).
- Stories are aggregated by @starter/storybook in Phase 06 — no Storybook config here.
- TypeScript strict; no `any` without justification.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-ribbon — RibbonGroup.test.tsx and RibbonTab.test.tsx must pass;
  earlier atom tests must still pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation
from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log
a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/ui-ribbon` (molecules, the 05.2 data model import, and the 05.3 atom reuse all typecheck).
- `pnpm vitest run` for `@starter/ui-ribbon` passes:
  - `RibbonGroup.test.tsx`: renders the group `Label` and each control; clicking a `button`-type control calls `onAction` with its `id`; `disabled` controls do not dispatch; axe reports no violations.
  - `RibbonTab.test.tsx`: renders the label; `active` applies the active class and `aria-selected`; click calls `onClick`; axe reports no violations (tab semantics).
  - Earlier atom tests (05.3) still pass.
- `pnpm lint` passes on `packages/ui-ribbon`.
- `pnpm format:check` passes on `packages/ui-ribbon`.

## Done criteria

- Both molecule folders exist with the full seven-file set each.
- `RibbonGroup` composes `RibbonButton`/`RibbonIcon` (by `control.type`) + `@starter/ui-core` `Label`; no atom styling duplicated.
- `RibbonTab` composes `@starter/ui-core` `Text`; active state is reflected in class + `aria-selected`.
- CSS uses `var(--*)` tokens only.
- Both `ComponentSpec`s are defined via `defineComponentSpec` with `level: 'molecule'`, `package: '@starter/ui-ribbon'`, and a `props` schema consistent with `types.ts`.
- Tests green; lint/format clean; earlier atom tests still pass.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The control `type` union from 05.2 may be wider than `['button','icon']` by the time this substep runs (e.g. `toggle`, `separator`) — `RibbonGroup` should map known types to components and either ignore or throw on unknown types in dev; if a wider union is needed, flag for the review sub-agent to reconcile 05.2 and log.
- `@starter/ui-core` `Label` / `Text` exact props may differ — adapt the wrappers and log.
- `aria-selected` semantics may require a `role="tab"` parent (`role="tablist"`) for full a11y compliance — the organism (05.5) owns the `tablist` role; `RibbonTab` should set `role="tab"` + `aria-selected` and let the organism wrap them in `role="tablist"`. Log if `RibbonTab` needs additional a11y props.
- The `RibbonGroup` data node from 05.2 may carry extra fields (e.g. a group `icon`, a `visible` flag) — pass through only the fields the molecule renders and log.
