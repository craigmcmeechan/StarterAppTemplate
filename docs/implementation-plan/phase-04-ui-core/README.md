# Phase 04 — `@starter/ui-core` (generic atomic-design component library)

**Goal:** Create `@starter/ui-core` — a generic, presentational React component library organised by **Atomic Design** (atoms → molecules → organisms → templates) whose every component is fully described by a machine-readable `ComponentSpec`. Because each component carries a Zod-validated spec and self-registers with `@starter/ui-renderer`'s registry on import, apps can render entire pages from a `PageSpec` (JSON tree of component instances) rather than hand-written TSX. This phase delivers a **representative starter set** of components — `Button`, `Icon`, `Input`, `Label`, `Badge`, `Text`, `FormField`, `MenuItem`, `Card`, `Dialog`, `PageLayout`, `SplitPane` — enough to build typical screens schema-driven and to establish the per-component folder pattern that every future component follows. By the end of the phase, `import '@starter/ui-core'` populates the renderer registry with all component specs, and `pnpm --filter @starter/ui-core build` emits a consumable ESM/CJS/d.ts package with bundled CSS.

**Depends on:** Phase 01 (`@starter/theme` — design tokens consumed via `var(--token)`), Phase 02 (`@starter/ui-spec` — `ComponentSpec` Zod schema + `defineComponentSpec()`), Phase 03 (`@starter/ui-renderer` — `registry.register(spec, Component)` self-registration target). Specifically 01.6 (theme barrel), 02.5 (ui-spec barrel), 03.6 (ui-renderer barrel).

**Scope package:** `@starter/ui-core` (`packages/ui-core`).

## Substeps

| Substep                               | Title                                                                                                     | Status      |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------- |
| [04.1](./01-package-scaffold.md)      | Package scaffold + registry self-registration pattern                                                     | not started |
| [04.2](./02-atom-button.md)           | Atom: `Button` (primary/secondary/ghost, sizes, loading, disabled)                                        | not started |
| [04.3](./03-atom-icon.md)             | Atom: `Icon` (SVG icon set wrapper; size via tokens)                                                      | not started |
| [04.4](./04-atom-input.md)            | Atom: `Input` (text input; value/onChange; aria; focus ring via token)                                    | not started |
| [04.5](./05-atom-label.md)            | Atom: `Label` (associated `htmlFor`)                                                                      | not started |
| [04.6](./06-atom-badge.md)            | Atom: `Badge` (count/status pill)                                                                         | not started |
| [04.7](./07-atom-text.md)             | Atom: `Text` (typographic primitive; sizes/weights via tokens)                                            | not started |
| [04.8](./08-molecule-form-field.md)   | Molecule: `FormField` (composes `Label` + `Input` + error text)                                           | not started |
| [04.9](./09-molecule-menu-item.md)    | Molecule: `MenuItem` (composes `Icon` + `Text`; optional shortcut)                                        | not started |
| [04.10](./10-organism-card.md)        | Organism: `Card` (header/body/footer named slots)                                                         | not started |
| [04.11](./11-organism-dialog.md)      | Organism: `Dialog` (modal; `open`/`onClose`; focus trap; a11y)                                            | not started |
| [04.12](./12-template-page-layout.md) | Template: `PageLayout` (header/main/aside/footer slots)                                                   | not started |
| [04.13](./13-template-split-pane.md)  | Template: `SplitPane` (resizable two-pane layout; `start`/`end` slots)                                    | not started |
| [04.14](./14-barrel-build.md)         | Barrel `src/index.ts` (imports all components → self-register) + build + full vitest + registry assertion | not started |

## Phase test plan (run after 04.14)

- `pnpm install` succeeds and links `@starter/ui-core` into the workspace.
- `pnpm --filter @starter/ui-core build` succeeds (tsup emits ESM + CJS + `.d.ts`, and the component CSS is bundled/copied into `dist/`).
- `pnpm -r typecheck` passes for `@starter/ui-core`.
- `pnpm vitest run` for `@starter/ui-core` passes:
  - Every component's `*.test.tsx` renders with Testing Library, asserts key props/interactions/a11y, and passes.
  - Every component's `ComponentSpec` parses via `defineComponentSpec` / `componentSpecSchema` (no spec is invalid).
  - Importing `@starter/ui-core` (the barrel) registers **all** component specs into the renderer registry: after `import '@starter/ui-core'`, `lookup('Button')`, `lookup('Icon')`, `lookup('Input')`, `lookup('Label')`, `lookup('Badge')`, `lookup('Text')`, `lookup('FormField')`, `lookup('MenuItem')`, `lookup('Card')`, `lookup('Dialog')`, `lookup('PageLayout')`, `lookup('SplitPane')` all resolve, and the registry size matches the number of components authored in 04.2–04.13.
- `pnpm lint` passes on `packages/ui-core`.
- `pnpm format:check` passes on `packages/ui-core`.

## Notes

- The atom/molecule/organism/template set delivered here is a **representative starter set**, not a closed catalogue. The schema-driven goal means the library **grows over time** — each new component follows the same per-component folder pattern (`index.ts`, `<Name>.tsx`, `<name>.css`, `types.ts`, `<Name>.test.tsx`, `<Name>.stories.tsx`, `<Name>.spec.ts`) and self-registers via the same `register(spec, Component)` call, so additions require no changes to the renderer or the build pipeline beyond a one-line barrel import.
- **Lower-only dependency rule** (from [docs/ui-library.md](../../ui-library.md)): a component may only depend on components at its own level or **lower**. Atoms depend on no other `ui-core` components; molecules depend on atoms; organisms on atoms/molecules; templates on lower levels. `Depends on:` in each substep honours this.
- **Storybook stories are authored here but aggregated later.** Each component substep creates its `<Name>.stories.tsx` (CSF 3); the single `@starter/storybook` catalog in Phase 06 globs `packages/ui-core/src/**/*.stories.*` to render them. No Storybook config lives in this package — only the story files.
- **CSS tokens, not hard-coded values.** Every component's `.css` consumes `@starter/theme` tokens via `var(--token)` (e.g. `var(--color-primary)`, `var(--radius-button)`, `var(--space-2)`); the spec's `themeKeys` lists the tokens consumed for documentation.
- This phase is documentation-only until the orchestrator dispatches sub-agents; these plan files are the source of truth for the sub-agent prompts.
