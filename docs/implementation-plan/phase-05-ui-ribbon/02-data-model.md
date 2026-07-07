# Phase 05 — ui-ribbon · Substep 05.2 — Ribbon data model + `Ribbon` `ComponentSpec`

**Status:** not started
**Depends on:** 05.1
**Scope package:** `@starter/ui-ribbon`

## Goal

Define the **data model** that makes the ribbon schema-driven: a Zod-validated `RibbonSpec` describing a ribbon as `tabs → groups → controls`, plus a top-level `Ribbon` `ComponentSpec` (level `organism`) whose `props` schema **is** the `RibbonSpec` schema, so a whole ribbon can be rendered from JSON via the `@starter/ui-renderer` registry. The data model covers: tabs (`id`, `label`, `groups`), groups (`id`, `label`, `controls`), and controls (`id`, `label`, `type`, `icon`, `action`, `disabled`). Control `type` is a string union of the ribbon's control kinds (the atoms/molecules rendered in 05.3–05.4: e.g. `button`, `icon`, with room to extend). `action` is a serialisable identifier the organism dispatches via `onAction(controlId)` (the actual handler resolution stays declarative, per `docs/schema-driven-ui.md`). Everything is defined with `defineComponentSpec` from `@starter/ui-spec`, and the inferred TS types (`z.infer`) are exported for use by the components in 05.3–05.5.

## Files

- `packages/ui-ribbon/src/data-model/types.ts` — Zod schemas: `ribbonControlSchema` (`id`, `label`, `type` union, optional `icon`, `action`, `disabled`), `ribbonGroupSchema` (`id`, `label`, `controls`), `ribbonTabSchema` (`id`, `label`, `groups`), `ribbonSpecSchema` (`tabs`). Plus inferred types: `RibbonControl`, `RibbonGroup`, `RibbonTab`, `RibbonSpec`. JSDoc on every exported schema/type.
- `packages/ui-ribbon/src/data-model/index.ts` — barrel re-exporting the schemas + inferred types from `./types`.
- `packages/ui-ribbon/src/organisms/ribbon/Ribbon.spec.ts` — the `Ribbon` `ComponentSpec` (level `organism`, package `@starter/ui-ribbon`) defined via `defineComponentSpec`; `props` is `ribbonSpecSchema`; `slots` is empty (the ribbon is fully data-driven from its props, not slot-composed); `events` includes `onAction`; `themeKeys` lists the ribbon layout tokens it will consume; `component` references the `Ribbon` organism (imported from `./Ribbon` — a placeholder module is acceptable for this substep since the organism is implemented in 05.5; the spec must still typecheck, so import the not-yet-implemented component via a temporary local stub or `as React.ComponentType<RibbonProps>` cast that 05.5 will replace). `defaults` documents the initial active tab (e.g. first tab).
- `packages/ui-ribbon/src/organisms/ribbon/types.ts` — `RibbonProps` interface (`spec: RibbonSpec`, `onAction?: (controlId: string) => void`, optional `defaultTabId`), derived from / consistent with the `Ribbon.spec.ts` props schema. JSDoc on every member.
- `packages/ui-ribbon/src/data-model/ribbon-spec.test.ts` — Vitest tests asserting the Zod schema accepts a valid full ribbon tree, rejects malformed trees (missing `id`, duplicate ids if enforced, unknown control `type`, non-array `controls`), and that the inferred `RibbonSpec` type matches.
- `packages/ui-ribbon/src/organisms/ribbon/Ribbon.spec.test.ts` — Vitest tests asserting the `Ribbon` `ComponentSpec` is well-formed (valid `name`, `level: 'organism'`, `package: '@starter/ui-ribbon'`, `props` is the `ribbonSpecSchema`) and validates a sample `RibbonSpec` via `defineComponentSpec`.

> Note: the per-component folder for `Ribbon` is created here with only `Ribbon.spec.ts`, `types.ts`, and the spec test. The implementation `Ribbon.tsx`, `ribbon.css`, `Ribbon.test.tsx`, `Ribbon.stories.tsx`, and `index.ts` are added in 05.5. Keep this substep focused on the data model + the `ComponentSpec` contract.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-ribbon src/organisms/ribbon/ folder)
- docs/ui-library.md  (per-component folder pattern; ComponentSpec contract; defineComponentSpec usage; props schema doubles as TS types via z.infer; spec is source of truth)
- docs/schema-driven-ui.md  (ComponentSpec shape; registry indexes specs by name; props validated against the Zod schema; declarative events — onAction is an event, the handler stays serialisable)
- docs/architecture.md  (ui-ribbon ─► ui-core, theme, ui-spec, ui-renderer)
- docs/implementation-plan/phase-05-ui-ribbon/02-data-model.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-ribbon/src/data-model/types.ts with Zod schemas:
   - ribbonControlSchema: id (string), label (string), type (z.enum(['button','icon']) — extensible
     union of the control kinds rendered in 05.3–05.4), icon (optional string — icon name resolved by
     ui-core Icon), action (optional string — serialisable control identifier dispatched via onAction),
     disabled (optional boolean, default false).
   - ribbonGroupSchema: id (string), label (string), controls (array of ribbonControlSchema, min 1).
   - ribbonTabSchema: id (string), label (string), groups (array of ribbonGroupSchema, min 1).
   - ribbonSpecSchema: tabs (array of ribbonTabSchema, min 1).
   - Export inferred types: RibbonControl, RibbonGroup, RibbonTab, RibbonSpec (via z.infer).
   - Add JSDoc on every exported schema and type.
2. Create packages/ui-ribbon/src/data-model/index.ts barrel re-exporting the schemas + types from ./types.
3. Create packages/ui-ribbon/src/organisms/ribbon/types.ts exporting RibbonProps:
   { spec: RibbonSpec; onAction?: (controlId: string) => void; defaultTabId?: string }.
   Add JSDoc on every member. Keep RibbonProps consistent with the Ribbon spec props schema.
4. Create packages/ui-ribbon/src/organisms/ribbon/Ribbon.spec.ts:
   - import { defineComponentSpec } from '@starter/ui-spec'; import { ribbonSpecSchema } from '../../data-model';
     import type { RibbonProps } from './types'; import the Ribbon component (see note below).
   - Define ribbonSpec via defineComponentSpec: name 'Ribbon', level 'organism',
     package '@starter/ui-ribbon', category 'navigation', summary 'OnlyOffice-style data-driven ribbon
     (tabs → groups → controls).', component: <the Ribbon organism reference>, props: ribbonSpecSchema,
     slots: [] (fully data-driven from props), events: ['onAction'],
     defaults: { defaultTabId: '<first tab id>' }, themeKeys: [<ribbon layout tokens it will consume>],
     version: 1.
   - The Ribbon organism is implemented in 05.5. For THIS substep, to keep the spec typechecking,
     either (a) create a temporary placeholder Ribbon.tsx in this folder that 05.5 will overwrite, or
     (b) cast an import. Prefer (a): a minimal `export function Ribbon(_: RibbonProps){ return null; }`
     stub with a JSDoc TODO noting 05.5 replaces it. Do NOT add Ribbon.tsx tests/stories/css/index here —
     only the stub so the spec resolves.
5. Create packages/ui-ribbon/src/data-model/ribbon-spec.test.ts: assert valid full ribbon trees parse;
     malformed trees (missing id, unknown control type, non-array controls, empty tabs) are rejected
     with clear Zod errors; the inferred RibbonSpec type compiles against a sample object.
6. Create packages/ui-ribbon/src/organisms/ribbon/Ribbon.spec.test.ts: assert the Ribbon ComponentSpec is
     well-formed (name/level/package/props schema identity) and that its props schema validates a sample
     RibbonSpec.

Conventions:
- JSDoc on all public functions, types, schemas, and React component props.
- Per-component folder pattern from docs/ui-library.md (Ribbon folder; only the spec + types + stub here).
- ComponentSpec via defineComponentSpec from @starter/ui-spec; props schema is ribbonSpecSchema; props
  TS type is z.infer of the same schema (no drift).
- TypeScript strict; no `any` without justification.
- Do NOT implement the real Ribbon organism, its CSS, tests, or stories — those are 05.5. Only the data
  model + the ComponentSpec contract + the stub to keep the spec typechecking.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-ribbon — ribbon-spec.test.ts and Ribbon.spec.test.ts must pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation
from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log
a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/ui-ribbon` (schemas, inferred types, `ComponentSpec`, and the `Ribbon` stub all typecheck).
- `pnpm vitest run` for `@starter/ui-ribbon` passes:
  - `ribbon-spec.test.ts`: valid `tabs → groups → controls` tree parses to the inferred `RibbonSpec`; missing `id`, unknown control `type`, non-array `controls`, and empty `tabs` are rejected by Zod.
  - `Ribbon.spec.test.ts`: the `Ribbon` `ComponentSpec` has `name: 'Ribbon'`, `level: 'organism'`, `package: '@starter/ui-ribbon'`, `props === ribbonSpecSchema`; a sample `RibbonSpec` validates against the props schema.
- `pnpm lint` passes on `packages/ui-ribbon`.
- `pnpm format:check` passes on `packages/ui-ribbon`.

## Done criteria

- `src/data-model/types.ts` and `src/data-model/index.ts` export the four schemas + four inferred types with JSDoc.
- `src/organisms/ribbon/Ribbon.spec.ts` defines `ribbonSpec` via `defineComponentSpec` with `props: ribbonSpecSchema`, `events: ['onAction']`, `level: 'organism'`.
- `src/organisms/ribbon/types.ts` exports `RibbonProps` consistent with the props schema.
- A minimal `Ribbon` stub exists so the spec's `component` reference typechecks (05.5 replaces it).
- Tests green; lint/format clean.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The control `type` union may need more kinds once 05.3–05.4 land (e.g. `toggle`, `separator`) — start with `['button','icon']` and note that 05.3/05.4 may widen the enum (review sub-agent would reconcile). Log if a wider enum is needed now.
- `defineComponentSpec` may require `component` to be a non-null `React.ComponentType` with no cast — if so, the `Ribbon.tsx` stub is mandatory (preferred) rather than a cast; adapt and log.
- The `action` field's shape (string identifier vs. a structured declarative handler object from `schema-driven-ui.md` v1 `on` map) may need to align with the Phase 03 handler resolution — if the renderer's `on` map already covers this, narrow `action` to a string id and let `onAction` resolve it; log the alignment.
- Zod `discriminatedUnion` vs `enum` for control `type` — if later substeps need per-type prop fields, switch to a discriminated union and log.
