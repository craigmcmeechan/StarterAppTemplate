# Phase 06 — `@starter/storybook` (single Storybook catalog)

**Goal:** Create `@starter/storybook` — a **single Storybook 8 instance** (Vite builder) that aggregates the stories from every UI component package via story globs, so there is one component catalog for the whole monorepo, not one Storybook per package. The catalog wraps every story in `@starter/theme`'s `ThemeProvider` (so components render with real design tokens) and adds a toolbar theme-switcher so reviewers flip between light/dark/custom without leaving Storybook. Component documentation is **derived from each component's `ComponentSpec`** (props, slots, events, defaults, themeKeys) via a custom docs page — so Storybook docs and the components can never drift apart; the spec is the single source of truth in both the registry and the docs. By the end of the phase, `pnpm --filter @starter/storybook storybook` boots a live catalog discovering all `@starter/ui-core` and `@starter/ui-ribbon` stories, and `pnpm --filter @starter/storybook build-storybook` produces a static `storybook-static/` directory suitable for hosting/CI.

**Depends on:** Phase 04 (`@starter/ui-core`) — its component `*.stories.tsx` files and `ComponentSpec`s; Phase 05 (`@starter/ui-ribbon`) — its `*.stories.tsx` files and `ComponentSpec`s (specifically 05.6 barrel); Phase 01 (`@starter/theme`) — `ThemeProvider` + token CSS consumed as the global decorator (specifically 01.6 barrel). Also Phase 00 (Bootstrap) for `@starter/tsconfig`, ESLint flat config, Prettier, and the Turbo pipeline.

**Scope package:** `@starter/storybook` (`packages/storybook`).

## Substeps

| Substep                                 | Title                                                                                                                                  | Status      |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| [06.1](./01-package-scaffold.md)        | Package scaffold (`@starter/storybook`, Storybook 8 + `@storybook/react-vite`, addons essentials/interactions/a11y, scripts, tsconfig) | not started |
| [06.2](./02-main-stories-globs.md)      | `.storybook/main.ts` — Vite framework, addons, story globs pointing at sibling UI packages                                             | not started |
| [06.3](./03-preview-theme-decorator.md) | `.storybook/preview.tsx` — `ThemeProvider` global decorator + theme-switcher toolbar addon                                             | not started |
| [06.4](./04-custom-docs-page.md)        | Custom docs page rendering props/slots/events/defaults/themeKeys from each component's `ComponentSpec`                                 | not started |
| [06.5](./05-run-and-build.md)           | Boot smoke + static build; verify all ui-core/ui-ribbon stories discovered; turbo.json `build-storybook` outputs                       | not started |

## Phase test plan (run after 06.5)

- `pnpm install` succeeds and links `@starter/storybook` into the workspace.
- `pnpm --filter @starter/storybook storybook` boots without errors and serves the catalog on port 6006.
- `pnpm --filter @starter/storybook build-storybook` succeeds and produces `packages/storybook/storybook-static/` (with an `index.html`).
- **Story discovery:** every `*.stories.tsx` from `@starter/ui-core` and `@starter/ui-ribbon` is discovered — no "No stories loaded" / missing-story warnings in the boot or build output; the sidebar lists every component from both packages.
- **Theme switcher:** the toolbar theme-switcher toggles `data-theme` on the root element between `light` and `dark` (and any registered custom themes); stories re-render with the active theme's tokens.
- **Spec-derived docs:** the custom docs page renders for a sample `ui-core` component (e.g. `Button`), showing a props table (name/type/required/default), slots, events, defaults, and themeKeys sourced from that component's `ComponentSpec` — not hand-written.
- `pnpm -r typecheck` passes for `@starter/storybook`.
- `pnpm lint` passes on `packages/storybook`.
- `pnpm format:check` passes on `packages/storybook`.

## Notes

- **One catalog, not many.** Storybook config lives only in `@starter/storybook`. UI packages ship `*.stories.tsx` files alongside their components; the single Storybook globs into them (`../../ui-core/src/**/*.stories.*`, `../../ui-ribbon/src/**/*.stories.*`). Adding a future UI package only requires adding its glob to `.storybook/main.ts` — no per-package Storybook. See [docs/storybook.md](../../storybook.md) and [ADR 0009](../../decisions/0009-single-storybook-package.md).
- **Docs derive from the spec.** The custom docs page reads each story's `ComponentSpec` (via a `spec` parameter / `componentMeta`) and renders props/slots/events/defaults/themeKeys from it. There are no hand-written prop tables that can drift from the components. See [docs/schema-driven-ui.md](../../schema-driven-ui.md) and [docs/storybook.md](../../storybook.md).
- **Theme integration.** The global `ThemeProvider` decorator and the theme-switcher toolbar addon are described in [docs/theming.md](../../theming.md) and [docs/storybook.md](../../storybook.md). Storybook is a runtime smoke target, not a Vitest target — its quality gates are boot + build + lint + format + typecheck.
- This phase is documentation-only until the orchestrator dispatches sub-agents; these plan files are the source of truth for the sub-agent prompts.
