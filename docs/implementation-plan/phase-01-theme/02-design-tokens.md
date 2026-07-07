# Phase 01 — Theme · Substep 01.2 — Design tokens + base CSS

**Status:** not started
**Depends on:** 01.1
**Scope package:** `@starter/theme`

## Goal

Write the token layer and global CSS that every component in the template will consume via `var(--token)`: `src/tokens.css` defining light and dark themes as CSS custom properties under `:root`/`[data-theme='light']` and `[data-theme='dark']`, plus a `prefers-color-scheme: dark` fallback for `:root:not([data-theme])`; and `src/base.css` providing a reset + base element styles that consume the tokens. This substep delivers CSS only — no React — and is the foundation for `ThemeProvider` setting `data-theme` in 01.4.

## Files

- `packages/theme/src/tokens.css` — design tokens as CSS custom properties. `:root, [data-theme='light']` define the light defaults (color-bg, color-fg, color-primary, radius-button, space-1/2/…, typography, shadow, z-index tokens); `[data-theme='dark']` overrides only the tokens that change; `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { …dark defaults… } }` applies the OS dark default when no explicit theme is set.
- `packages/theme/src/base.css` — CSS reset (box-sizing, margin/padding zero, html/body defaults) + base element styles that consume tokens (`body { background: var(--color-bg); color: var(--color-fg); }`, etc.). Imports `tokens.css` (or is co-imported by the barrel — pick one import order and document it in a header comment).
- `packages/theme/src/index.css` — thin CSS entry that imports `tokens.css` then `base.css`, re-exported by the barrel so consumers can `import '@starter/theme'` for CSS or `import '@starter/theme/tokens.css'` directly.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the design-token CSS layer for @starter/theme.

Read first (source of truth):
- docs/theming.md  (the exact CSS structure: :root/[data-theme='light'], [data-theme='dark'], prefers-color-scheme fallback, var(--token) rule)
- docs/repository-structure.md  (packages/theme/src files)
- docs/implementation-plan/phase-01-theme/02-design-tokens.md  (this substep)

Scope (do ONLY this): create only the CSS files in packages/theme/src. No React, no TS, no tests. Specifically:
1. packages/theme/src/tokens.css:
   - `:root, [data-theme='light'] { …light tokens… }` covering color (color-bg, color-fg, color-primary, and a few semantic colors), radius (radius-button, radius-sm/md/lg), spacing (space-1, space-2, …, space-8 or similar), typography (font-size-root, line-height, font-family), shadow, and z-index tokens. Use the exact token names from docs/theming.md where it names them, and reasonable hex/px values otherwise.
   - `[data-theme='dark'] { …overrides only… }` — override color-bg, color-fg, color-primary (use the dark values from docs/theming.md: bg #0b0b0c, fg #f5f5f5, primary #60a5fa). Tokens not overridden are inherited.
   - `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { …same dark overrides… } }` — the OS-dark default applied only when no explicit data-theme is set.
2. packages/theme/src/base.css:
   - A minimal reset (*, *::before, *::after { box-sizing: border-box; }, body margin 0, etc.).
   - Base element styles that consume tokens: `html { font-size: var(--font-size-root); }`, `body { background: var(--color-bg); color: var(--color-fg); font-family: var(--font-family); line-height: var(--line-height); }`, and a couple of sensible base rules (a link color via var(--color-primary), button base reset). Consume tokens via var(--token); never hard-coded values.
   - Header comment stating import order: tokens first, then base.
3. packages/theme/src/index.css: `@import './tokens.css'; @import './base.css';` — the package CSS entry the barrel will re-export.

Conventions:
- JSDoc not applicable (CSS). Add a short header comment to each file describing its role and the data-theme switching rule.
- Use the exact token names from docs/theming.md where it names them.
- Components consume tokens via var(--token); enforce this rule in this file's comments.

When done, run and report results for:
- pnpm -r typecheck  (no TS added; should still pass)
- pnpm vitest run  (for @starter/theme — still no tests; exits cleanly)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` still passes (no TS touched).
- `pnpm --filter @starter/theme build` copies `tokens.css` and `base.css` into `dist/` (the tsup copy step from 01.1 now has real files to copy).
- `pnpm lint` and `pnpm format:check` pass on the new CSS.
- Manual/inspector: `tokens.css` contains `:root, [data-theme='light']` and `[data-theme='dark']` blocks and a `prefers-color-scheme: dark` block scoped to `:root:not([data-theme])`; `base.css` consumes `var(--token)` for every visual value (no hard-coded colors/sizes).

## Done criteria

- `tokens.css`, `base.css`, and `index.css` exist with the light/dark/prefers-color-scheme structure exactly as described in `docs/theming.md`.
- Every visual value in `base.css` is a `var(--token)` reference; no hard-coded colors/sizes.
- `pnpm --filter @starter/theme build` emits the CSS files into `dist/`.
- Lint/format clean; no regression to typecheck.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The token set in `docs/theming.md` is illustrative rather than exhaustive — add the obvious missing semantic tokens (e.g. color-surface, color-muted, color-border) and log the additions.
- `@import` order in `index.css` vs separate subpath exports — if the `exports` map in 01.1 already exposes `./tokens.css` and `./base.css` directly, `index.css` is additive; keep both paths working and log if you change the export shape.
- PostCSS/Lightning CSS preprocessing needed for `@media (prefers-color-scheme)` in tsup — if tsup passes CSS through untransformed, that's fine (the file is consumed raw by Vite/Tauri); log only if a preprocessor is required.
