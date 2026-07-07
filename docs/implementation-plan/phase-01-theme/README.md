# Phase 01 — Theme (`@starter/theme`)

**Goal:** Build the `@starter/theme` package — the leaf of the UI dependency graph — which provides design tokens as CSS custom properties, a global reset/base, and the React `ThemeProvider` + `useTheme()` hook with light/dark switching, custom-theme registration, and `localStorage` persistence. This package is consumed by `@starter/ui-core`, `@starter/ui-ribbon`, and the apps, and is the foundation every later UI substep renders against.

**Depends on:** Phase 00 (root tooling + `@starter/tsconfig` + `@starter/eslint-config` + Vitest base are in place).

**Scope package:** `@starter/theme` (`packages/theme`).

## Substeps

| Substep                          | Title                                                                              | Status      |
| -------------------------------- | ---------------------------------------------------------------------------------- | ----------- |
| [01.1](./01-package-scaffold.md) | Package scaffold (`@starter/theme` package.json, tsconfig, tsup, vitest, eslint)   | not started |
| [01.2](./02-design-tokens.md)    | Design tokens (`tokens.css` light/dark) + `base.css` reset + CSS export            | not started |
| [01.3](./03-theme-context.md)    | Theme context + `useTheme()` hook + tests                                          | not started |
| [01.4](./04-theme-provider.md)   | `ThemeProvider` (sets `data-theme`, persists to `localStorage`) + tests            | not started |
| [01.5](./05-themes-registry.md)  | `themes.ts` registry (light/dark built-in) + custom theme registration API + tests | not started |
| [01.6](./06-barrel-build.md)     | Barrel `index.ts` + `pnpm --filter @starter/theme build` + typecheck               | not started |

## Phase test plan (run after 01.6)

- `pnpm install` succeeds with `@starter/theme` linked into the workspace.
- `pnpm --filter @starter/theme build` succeeds: tsup emits ESM + CJS to `dist/` **and** copies `tokens.css` / `base.css` into `dist/` (verify the CSS files exist in `dist/`).
- `pnpm -r typecheck` passes for `@starter/theme` (and does not regress other workspaces).
- `pnpm vitest run` for `@starter/theme` runs the context, provider, and registry tests and passes.
- `pnpm lint` passes on `packages/theme/**`.
- `pnpm format:check` passes on `packages/theme/**`.
- Runtime check: in a jsdom test, rendering `<ThemeProvider defaultTheme="dark">` sets `document.documentElement.getAttribute('data-theme')` to `'dark'`; calling `setTheme('light')` from `useTheme()` flips it to `'light'` and writes `starter-theme` to `localStorage`.

## Notes

- `@starter/theme` is a **leaf** package: it depends on no other `@starter/*` workspace, only on `react` (peer) + dev tooling. This is enforced by pnpm's workspace boundaries (see [architecture.md](../../architecture.md) dependency direction: `ui-ribbon ─► ui-core ─► theme`).
- Theming is CSS-variable based (no CSS-in-JS runtime). Tokens are switched via a `data-theme` attribute on a root element; `prefers-color-scheme` provides the OS default when no explicit theme is set. See [theming.md](../../theming.md).
- Both frontends are CSR (Vite + React SPAs), so `localStorage` is the persistence layer and there is no SSR hydration mismatch to handle.
