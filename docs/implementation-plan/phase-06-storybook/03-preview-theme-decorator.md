# Phase 06 — storybook · Substep 06.3 — `.storybook/preview.tsx` (ThemeProvider decorator + theme-switcher toolbar)

**Status:** not started
**Depends on:** 06.2
**Scope package:** `@starter/storybook`

## Goal

Create `.storybook/preview.tsx` (or `.tsx`) adding a **global `ThemeProvider` decorator** that wraps every story so components render with real `@starter/theme` design tokens, importing the theme package's tokens CSS so the CSS variables are present. Also register a **theme-switcher toolbar addon**: a Storybook toolbar glyph (using `@storybook/addon-themes` if it was added in 06.1/06.2, or a small custom global type + toolbar entry) that toggles the active theme between `light` and `dark` (and any registered custom themes) and applies `data-theme` through the `ThemeProvider`. Done = a story rendered in Storybook has `data-theme` set on the root element, and clicking the toolbar glyph flips it between `light` and `dark`, restyling the component via the token swap.

## Files

- `packages/storybook/.storybook/preview.tsx` — `Preview` export with: a global decorator wrapping `<Story />` in `<ThemeProvider defaultTheme="light" storageKey="storybook-theme">`; an `import '@starter/theme/...'` for the token CSS (the package's exported CSS entry, e.g. `@starter/theme/styles.css` or the barrel's CSS — match the export added in 01.6); `parameters` configuring the theme switcher (the `theme` global type listing `light`/`dark`/custom, with a toolbar icon). If using `@storybook/addon-themes`, configure it via `parameters.themes` instead of a hand-rolled global.
- `packages/storybook/.storybook/manager.ts` (optional) — only if a custom toolbar glyph / manager UI tweak is needed; otherwise omit. (The `docs/storybook.md` structure lists it as optional.)

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/storybook.md  (ThemeProvider decorator + theme-switcher toolbar section, preview.tsx example)
- docs/theming.md  (ThemeProvider API: defaultTheme, storageKey, useTheme, data-theme, themes registry)
- docs/repository-structure.md  (packages/theme exports)
- docs/implementation-plan/phase-06-storybook/03-preview-theme-decorator.md  (this substep)

Scope (do ONLY this):
1. Create packages/storybook/.storybook/preview.tsx:
   - import the @starter/theme tokens CSS (match the CSS export added in Phase 01 — e.g.
     `import '@starter/theme/styles.css'`; if the export name differs, use what 01.6 added and log).
   - import { ThemeProvider } from '@starter/theme'.
   - import type { Preview } from '@storybook/react'.
   - decorators: a global decorator that wraps <Story /> in
       <ThemeProvider defaultTheme="light" storageKey="storybook-theme">
         <Story />
       </ThemeProvider>
   - parameters: register the theme switcher.
       * If @storybook/addon-themes is in the package (06.1 deviation): configure it via
         parameters.themes (list light/dark/custom, default 'light', toolbar icon).
       * Otherwise: declare a `theme` global type (in initialGlobals or globalTypes) with
         light/dark/(custom) values + a toolbar icon, and have the decorator read the global
         and call useTheme()/setTheme() — or apply data-theme — when it changes.
   - Export the preview object as default.
2. (Optional) create packages/storybook/.storybook/manager.ts ONLY if a custom toolbar glyph
   that the addon doesn't already provide is required. Default: omit.

Conventions:
- ONE catalog — this decorator wraps every story from every UI package; no per-package preview.
- JSDoc on the decorator and any helper functions/types you add.
- TypeScript strict; no `any` without justification.
- The decorator MUST be a React component (preview.tsx, not preview.ts) because it returns JSX.

When done, run and report results for:
- pnpm -r typecheck
- pnpm lint
- pnpm format:check
- (smoke, optional) pnpm --filter @starter/storybook storybook — confirm a story renders with
  data-theme on the root and the toolbar switcher is visible; kill after confirming.

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any
deviation from the plan with a one-line reason. If you deviated, say so explicitly so the
orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/storybook` (preview.tsx typechecks against `Preview` from `@storybook/react` and `ThemeProvider` from `@starter/theme`).
- `pnpm lint` passes on `packages/storybook/.storybook/preview.tsx`.
- `pnpm format:check` passes.
- **Decorator smoke:** `pnpm --filter @starter/storybook storybook` boots; a sample `ui-core` story (e.g. `Button`) renders and the rendered root element has `data-theme="light"` (or the `ThemeProvider`'s applied attribute); toggling the toolbar switcher changes `data-theme` to `dark` and the component restyles via the token swap. (Full assertion in 06.5; here just confirm it works at all.)
- The theme CSS import resolves (no "cannot resolve '@starter/theme/styles.css'" error) — if the export name differs from 01.6, use the actual one and log.

## Done criteria

- `packages/storybook/.storybook/preview.tsx` exists, exports a `Preview` default, and wraps every story in `<ThemeProvider>`.
- The `@starter/theme` token CSS is imported so CSS variables are present in the Storybook iframe.
- A theme switcher is registered (via `@storybook/addon-themes` if adopted, or a `theme` global type + toolbar icon + decorator wiring) that toggles `light`/`dark`/(custom) and updates `data-theme` through the provider.
- typecheck / lint / format:check green; the boot smoke shows `data-theme` toggling.
- No `main.ts` changes (06.2) and no docs-page component (06.4) created here.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- `@storybook/addon-themes` was added in 06.1/06.2 — use its `parameters.themes` config (preferred, less code) instead of a hand-rolled global type, and log which path was taken.
- The `@starter/theme` CSS export name is not `styles.css` (e.g. it's `tokens.css` exported via the package barrel) — import the actual export and log.
- `ThemeProvider`'s API from 01.6 differs from the `docs/theming.md` example (e.g. it takes `theme` not `defaultTheme`, or applies `data-theme` to a wrapper rather than `document.documentElement`) — adapt the decorator to the real API and log a PLANVARIATION so 06.4 and Phase 10 stay consistent.
- A `prefers-color-scheme` flash or SSR-style guard is needed inside the decorator — add it and log.
