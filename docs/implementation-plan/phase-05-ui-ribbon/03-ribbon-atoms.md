# Phase 05 — ui-ribbon · Substep 05.3 — Ribbon atoms (`RibbonButton`, `RibbonIcon`)

**Status:** not started
**Depends on:** 05.1
**Scope package:** `@starter/ui-ribbon`

## Goal

Create the two ribbon-specific atoms, each in its own per-component folder with the full file set (`index.ts`, `<Name>.tsx`, `<name>.css`, `types.ts`, `<Name>.test.tsx`, `<Name>.stories.tsx`, `<Name>.spec.ts`):

- **`RibbonButton`** — a ribbon-sized button that **reuses `@starter/ui-core` `Button`** for its base styling/interaction and layers ribbon-specific sizing/spacing on top (the ribbon is a layout layer on `ui-core`; do not duplicate `Button` styles). Accepts `label`, optional `icon`, `disabled`, and an `onAction(controlId)` callback wired by the organism in 05.5.
- **`RibbonIcon`** — a ribbon-sized icon that **reuses `@starter/ui-core` `Icon`** for rendering, with ribbon-specific sizing.

Both export a `ComponentSpec` (level `atom`, package `@starter/ui-ribbon`) defined via `defineComponentSpec` from `@starter/ui-spec`. These atoms reuse `ui-core` atoms rather than re-implementing them — the invariant from `docs/ui-library.md` ("`ui-ribbon` → `ui-core` → `theme`").

## Files

- `packages/ui-ribbon/src/atoms/ribbon-button/index.ts` — barrel: `export * from './RibbonButton';`, `export * from './RibbonButton.spec';`, `export * from './types';`.
- `packages/ui-ribbon/src/atoms/ribbon-button/RibbonButton.tsx` — implementation. Renders a `@starter/ui-core` `Button` with ribbon sizing classes; props from `types.ts`; consumes ribbon tokens via `var(--*)`. JSDoc on the component and props.
- `packages/ui-ribbon/src/atoms/ribbon-button/ribbon-button.css` — ribbon-specific sizing/spacing layered on top of `ui-core` `Button`; consume theme tokens, no hard-coded values.
- `packages/ui-ribbon/src/atoms/ribbon-button/types.ts` — `RibbonButtonProps` (`id: string`, `label: string`, `icon?: string`, `disabled?: boolean`, `onAction?: (controlId: string) => void`); Zod schema `ribbonButtonPropsSchema` consistent with it.
- `packages/ui-ribbon/src/atoms/ribbon-button/RibbonButton.test.tsx` — renders, label text, disabled state, click calls `onAction` with the control `id`; axe pass.
- `packages/ui-ribbon/src/atoms/ribbon-button/RibbonButton.stories.tsx` — CSF 3: default, with icon, disabled, dark-theme (aggregated by `@starter/storybook` in Phase 06).
- `packages/ui-ribbon/src/atoms/ribbon-button/RibbonButton.spec.ts` — `ribbonButtonSpec` via `defineComponentSpec`: `name: 'RibbonButton'`, `level: 'atom'`, `package: '@starter/ui-ribbon'`, `category: 'actions'`, `props: ribbonButtonPropsSchema`, `events: ['onAction']`, `themeKeys: [...]`, `version: 1`.
- `packages/ui-ribbon/src/atoms/ribbon-icon/index.ts` — barrel (same shape).
- `packages/ui-ribbon/src/atoms/ribbon-icon/RibbonIcon.tsx` — renders `@starter/ui-core` `Icon` with ribbon sizing; props from `types.ts`.
- `packages/ui-ribbon/src/atoms/ribbon-icon/ribbon-icon.css` — ribbon-specific icon sizing; tokens via `var(--*)`.
- `packages/ui-ribbon/src/atoms/ribbon-icon/types.ts` — `RibbonIconProps` (`name: string`, `label?: string`, `disabled?: boolean`); Zod schema `ribbonIconPropsSchema`.
- `packages/ui-ribbon/src/atoms/ribbon-icon/RibbonIcon.test.tsx` — renders the named icon via `ui-core` `Icon`; a11y label when provided; axe pass.
- `packages/ui-ribbon/src/atoms/ribbon-icon/RibbonIcon.stories.tsx` — CSF 3: default icon, with label, disabled, dark-theme.
- `packages/ui-ribbon/src/atoms/ribbon-icon/RibbonIcon.spec.ts` — `ribbonIconSpec` via `defineComponentSpec`: `name: 'RibbonIcon'`, `level: 'atom'`, `package: '@starter/ui-ribbon'`, `category: 'media'`, `props: ribbonIconPropsSchema`, `themeKeys: [...]`, `version: 1`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-ribbon src/atoms/ layout)
- docs/ui-library.md  (per-component folder pattern: index.ts, <Name>.tsx, <name>.css, types.ts, <Name>.test.tsx, <Name>.stories.tsx, <Name>.spec.ts; ComponentSpec contract; lower-only dependency rule; reuse ui-core atoms; token consumption via var(--*))
- docs/schema-driven-ui.md  (defineComponentSpec; props schema doubles as TS types; events list)
- docs/architecture.md  (ui-ribbon ─► ui-core; reuse atoms)
- docs/implementation-plan/phase-05-ui-ribbon/03-ribbon-atoms.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-ribbon/src/atoms/ribbon-button/ with the full per-component file set:
   - index.ts: barrel re-exporting RibbonButton, RibbonButtonProps, ribbonButtonSpec.
   - types.ts: RibbonButtonProps { id: string; label: string; icon?: string; disabled?: boolean;
     onAction?: (controlId: string) => void } + ribbonButtonPropsSchema (Zod). JSDoc on all.
   - RibbonButton.tsx: renders @starter/ui-core Button (import { Button } from '@starter/ui-core') with
     ribbon-specific sizing via a className + ribbon-button.css. On click, calls onAction?.(id). JSDoc.
   - ribbon-button.css: ribbon sizing/spacing on top of ui-core Button; consume theme tokens via var(--*).
   - RibbonButton.test.tsx: renders label; disabled state prevents onAction; click calls onAction with id;
     axe pass (no violations).
   - RibbonButton.stories.tsx: CSF 3 — default, with icon, disabled, dark-theme.
   - RibbonButton.spec.ts: ribbonButtonSpec via defineComponentSpec — name 'RibbonButton', level 'atom',
     package '@starter/ui-ribbon', category 'actions', props ribbonButtonPropsSchema, events ['onAction'],
     themeKeys [<tokens consumed>], version 1.
2. Create packages/ui-ribbon/src/atoms/ribbon-icon/ with the full per-component file set:
   - index.ts: barrel re-exporting RibbonIcon, RibbonIconProps, ribbonIconSpec.
   - types.ts: RibbonIconProps { name: string; label?: string; disabled?: boolean } + ribbonIconPropsSchema.
   - RibbonIcon.tsx: renders @starter/ui-core Icon (import { Icon } from '@starter/ui-core') with ribbon
     sizing via ribbon-icon.css. JSDoc.
   - ribbon-icon.css: ribbon icon sizing; tokens via var(--*).
   - RibbonIcon.test.tsx: renders the named icon via ui-core Icon; a11y label when provided; axe pass.
   - RibbonIcon.stories.tsx: CSF 3 — default, with label, disabled, dark-theme.
   - RibbonIcon.spec.ts: ribbonIconSpec via defineComponentSpec — name 'RibbonIcon', level 'atom',
     package '@starter/ui-ribbon', category 'media', props ribbonIconPropsSchema, themeKeys [...], version 1.

Conventions:
- JSDoc on all public functions, types, and React component props.
- Per-component folder pattern from docs/ui-library.md (one folder per component, kebab-case folder,
  PascalCase component file).
- REUSE @starter/ui-core Button and Icon — do NOT re-implement button/icon styling. The ribbon is a
  layout layer on top; only ribbon-specific sizing/spacing lives here.
- Token consumption via var(--*) — no hard-coded colors/sizes.
- ComponentSpec via defineComponentSpec from @starter/ui-spec; props TS types are z.infer of the schemas
  (no drift between types.ts and *.spec.ts).
- Stories are aggregated by @starter/storybook in Phase 06 — do NOT add Storybook config here.
- TypeScript strict; no `any` without justification.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-ribbon — RibbonButton.test.tsx and RibbonIcon.test.tsx must pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation
from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log
a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/ui-ribbon` (atoms, specs, and `ui-core` reuse all typecheck).
- `pnpm vitest run` for `@starter/ui-ribbon` passes:
  - `RibbonButton.test.tsx`: renders the label; clicking calls `onAction` with the control `id`; `disabled` prevents the callback; axe reports no violations.
  - `RibbonIcon.test.tsx`: renders the named icon via `@starter/ui-core` `Icon`; an a11y label is present when `label` is provided; axe reports no violations.
- `pnpm lint` passes on `packages/ui-ribbon`.
- `pnpm format:check` passes on `packages/ui-ribbon`.

## Done criteria

- Both component folders exist with the full seven-file set each.
- `RibbonButton` and `RibbonIcon` import and render `@starter/ui-core` `Button`/`Icon` (no duplicated base styling).
- CSS uses `var(--*)` tokens only; ribbon-specific sizing is layered on top of `ui-core` base.
- Both `ComponentSpec`s are defined via `defineComponentSpec` with `level: 'atom'`, `package: '@starter/ui-ribbon'`, and a `props` schema consistent with `types.ts`.
- Tests green; lint/format clean.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `@starter/ui-core` `Button`/`Icon` exact props surface (variants, sizes, icon name format) may differ from what these wrappers assume — adapt the wrapper props and log; if the mismatch is structural, flag for the review sub-agent to reconcile with the Phase 04 plan.
- `ui-core` `Icon` may resolve icon names via a registry that needs initialising in tests — set it up in the test setup file and log.
- The `onAction(controlId)` callback shape may need to align with the Phase 03 declarative `on` map / `RibbonSpec.action` field from 05.2 — keep `RibbonButton` calling `onAction?.(id)` and let the organism (05.5) bridge to the data model; log any drift.
- axe may flag the bare icon without a label — ensure `RibbonIcon` always provides an a11y name (aria-label or alt) and log.
