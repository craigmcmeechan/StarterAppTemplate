# Phase 05 — `@starter/ui-ribbon` (OnlyOffice-style data-driven ribbon)

**Goal:** Create the `@starter/ui-ribbon` package — a React Ribbon UI that clones the **UX pattern** of OnlyOffice's ribbon (tabs → groups → controls), built as Atomic-Design components (`atoms/` → `molecules/` → `organisms/`) on top of `@starter/ui-core` atoms. The ribbon is a **layout/data-driven layer**: its structure (tabs, groups, controls) is also described by a Zod-validated `RibbonSpec` data model and a top-level `Ribbon` `ComponentSpec` (level `organism`), so a whole ribbon can be rendered from JSON via the `@starter/ui-renderer` registry — not just hand-written TSX. The package self-registers its component specs into the registry on import, exactly like `@starter/ui-core` does in Phase 04. By the end of this phase a consumer can `import '@starter/ui-ribbon'` to populate the registry, render a `<Ribbon spec={ribbonSpec} onAction={...} />` from a data model, switch active tabs, and dispatch `onAction(controlId)` callbacks.

**Depends on:** Phase 04 (`@starter/ui-core`) — specifically the atoms (`Button`, `Icon`, `Text`, `Label`) established there, which `ui-ribbon` reuses rather than duplicating. Also depends on Phase 02 (`@starter/ui-spec`) for `defineComponentSpec` + Zod, Phase 03 (`@starter/ui-renderer`) for the registry the package self-registers into, Phase 01 (`@starter/theme`) for tokens, and Phase 00 (Bootstrap) for `@starter/tsconfig`, ESLint flat config, Prettier, and the Vitest base.

**Scope package:** `@starter/ui-ribbon` (`packages/ui-ribbon`).

## Substeps

| Substep                          | Title                                                                                                                                                                                                    | Status      |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| [05.1](./01-package-scaffold.md) | Package scaffold (`@starter/ui-ribbon`, tsup ESM+CJS+dts+CSS, vitest + jsdom + Testing Library, eslint)                                                                                                  | not started |
| [05.2](./02-data-model.md)       | Ribbon data model (`RibbonSpec` Zod schema: tabs → groups → controls) + `Ribbon` `ComponentSpec` (organism)                                                                                              | not started |
| [05.3](./03-ribbon-atoms.md)     | Ribbon atoms: `RibbonButton`, `RibbonIcon` (reuse `ui-core` styling; full folders + specs)                                                                                                               | not started |
| [05.4](./04-ribbon-molecules.md) | Ribbon molecules: `RibbonGroup`, `RibbonTab` (compose ribbon atoms + `ui-core` `Label`/`Text`; full folders + specs)                                                                                     | not started |
| [05.5](./05-ribbon-organism.md)  | `Ribbon` organism + `RibbonContext` (active-tab state + `onAction(controlId)`); renders tabs header + active group; tab-switching + action-dispatch tests                                                | not started |
| [05.6](./06-barrel-build.md)     | Barrel `index.ts` (components + specs + `RibbonSpec` data model + `registerAll` side-effect) + build + typecheck + full vitest + lint + format; assert importing the package registers the `Ribbon` spec | not started |

## Phase test plan (run after 05.6)

- `pnpm install` succeeds and links `@starter/ui-ribbon` into the workspace.
- `pnpm --filter @starter/ui-ribbon build` succeeds (tsup emits ESM + CJS + `.d.ts` + bundled CSS).
- `pnpm -r typecheck` passes for `@starter/ui-ribbon`.
- `pnpm vitest run` for `@starter/ui-ribbon` passes:
  - **Data model:** `RibbonSpec` Zod schema accepts a valid `tabs → groups → controls` tree (with `id`/`label` on tabs and groups, and `id`/`label`/`type`/`icon`/`action`/`disabled` on controls); rejects malformed trees (missing `id`, duplicate ids, unknown control `type`) with clear Zod errors.
  - **Atoms:** `RibbonButton` renders with ribbon-specific sizing and reuses `@starter/ui-core` `Button` styling; `RibbonIcon` renders the named icon via `ui-core` `Icon`; both accept their `ComponentSpec` props schemas.
  - **Molecules:** `RibbonGroup` renders a labelled cluster of controls; `RibbonTab` renders a tab label with an active state.
  - **Organism:** `<Ribbon spec={validRibbonSpec} onAction={fn} />` renders the tabs header and the active tab's groups/controls; clicking a different tab header switches the active group; clicking a control calls `onAction` with that control's `id`.
  - **Schema-driven / registry:** importing `@starter/ui-ribbon` (or calling its `registerAll`) registers the `Ribbon` `ComponentSpec` into `@starter/ui-renderer`'s registry; `lookup('Ribbon')` returns the spec; invalid `RibbonSpec` props are rejected by the spec's `props` schema.
- `pnpm lint` passes on `packages/ui-ribbon`.
- `pnpm format:check` passes on `packages/ui-ribbon`.

## Notes

- `@starter/ui-ribbon` **reuses `@starter/ui-core` atoms** (`Button`, `Icon`, `Text`, `Label`) rather than duplicating their styles. The ribbon is a layout/data-driven layer on top: its own atoms (`RibbonButton`, `RibbonIcon`) are thin ribbon-specific wrappers around the `ui-core` atoms (ribbon sizing/spacing), not a parallel styling system.
- The ribbon must be renderable from a JSON `RibbonSpec` (the data model from 05.2), not just hand-written TSX — this is the schema-driven goal applied to the ribbon. The `Ribbon` `ComponentSpec`'s `props` schema **is** the `RibbonSpec` schema, so a whole ribbon can appear as a node in a `PageSpec`.
- Stories authored in this phase (`*.stories.tsx`) are aggregated by `@starter/storybook` in **Phase 06**; no Storybook config is added here. Each component folder still ships a `*.stories.tsx` per the per-component folder pattern.
- The package self-registers its specs into `@starter/ui-renderer`'s registry on import, mirroring the `ui-core` pattern from Phase 04: the barrel imports every component folder and calls `registry.register(spec)` for each, and exposes a `registerAll` side-effect entry that an app can import.
- This phase is documentation-only until the orchestrator dispatches sub-agents; these plan files are the source of truth for the sub-agent prompts.
