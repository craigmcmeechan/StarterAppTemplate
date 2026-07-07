# Phase 01 — Theme · Substep 01.4 — `ThemeProvider` (data-theme + persistence)

**Status:** not started
**Depends on:** 01.3
**Scope package:** `@starter/theme`

## Goal

Implement `ThemeProvider`, the React component that makes the theme system active: on mount it resolves the initial theme (stored preference → `defaultTheme` prop → OS `prefers-color-scheme`), sets `data-theme` on a configurable root element (default `document.documentElement`), provides the theme context value (`theme`, `themes`, `setTheme`) to children, and persists theme changes to `localStorage` under `storageKey`. Switching is an instant CSS-variable swap (no re-render of the token layer). This substep delivers the component and its tests; the built-in light/dark registry wiring lands in 01.5.

## Files

- `packages/theme/src/ThemeProvider.tsx` — `ThemeProvider` component. Props: `defaultTheme?: string` (default `'light'`), `storageKey?: string` (default `'starter-theme'`), `root?: HTMLElement | (() => HTMLElement | null)` (default `document.documentElement`), `themes?: readonly string[]` (default `['light','dark']` until 01.5 wires the registry), `children: ReactNode`. On mount: read `localStorage[storageKey]`; if present and in `themes`, use it; else use `defaultTheme`; else fall back to OS `prefers-color-scheme: dark` → `'dark'`, else `'light'`. Effect sets `root.setAttribute('data-theme', theme)`. `setTheme(name)` updates state, writes `localStorage[storageKey]`, and re-applies the attribute. Provides `ThemeContextValue` via `ThemeContext.Provider`.
- `packages/theme/src/ThemeProvider.test.tsx` — Vitest + Testing Library tests covering: initial attribute set, stored-preference precedence, `defaultTheme` fallback, OS fallback, `setTheme` flips `data-theme` and writes `localStorage`, and an invalid stored value falls back to `defaultTheme`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the ThemeProvider component for @starter/theme.

Read first (source of truth):
- docs/theming.md  (ThemeProvider behavior: sets data-theme on document.documentElement by default; reads storageKey on mount falling back to defaultTheme then prefers-color-scheme; exposes useTheme(); localStorage persistence; apply before first paint to avoid flash)
- docs/repository-structure.md  (packages/theme/src/ThemeProvider.tsx)
- docs/implementation-plan/phase-01-theme/04-theme-provider.md  (this substep)
- packages/theme/src/theme-context.ts  (from 01.3 — the context + useTheme hook this provider must populate)

Scope (do ONLY this): implement ThemeProvider.tsx + tests. Do NOT modify theme-context.ts (use it as-is). Do NOT create themes.ts (next substep). Specifically:
1. packages/theme/src/ThemeProvider.tsx:
   - Props interface `ThemeProviderProps` with JSDoc: defaultTheme?: string (default 'light'), storageKey?: string (default 'starter-theme'), root?: HTMLElement | (() => HTMLElement | null) (default document.documentElement), themes?: readonly string[] (default ['light','dark']), children: ReactNode.
   - Resolve initial theme on mount: read localStorage[storageKey]; if it's in `themes`, use it; else if defaultTheme is provided and in themes, use it; else fall back to prefers-color-scheme: dark -> 'dark' (else 'light').
   - useEffect sets `root.setAttribute('data-theme', theme)` whenever theme changes. Resolve `root` lazily (handle the function form).
   - `setTheme(name)`: if name is in themes, set state, write localStorage[storageKey] = name, and update the attribute (the effect can do the attribute update).
   - Render `<ThemeContext.Provider value={{ theme, themes, setTheme }}>{children}</ThemeContext.Provider>`.
   - SSR note from docs/theming.md: both frontends are CSR, so localStorage/document are safe to access in effects and during render (guard document access for safety but don't build an SSR path).
2. packages/theme/src/ThemeProvider.test.tsx (Vitest + @testing-library/react, jsdom):
   - Renders `<ThemeProvider defaultTheme="dark">X</ThemeProvider>` → `document.documentElement.getAttribute('data-theme')` === 'dark' and child 'X' is present.
   - With localStorage[storageKey] preset to 'light' and defaultTheme='dark', the stored value wins (data-theme === 'light').
   - With no stored value and defaultTheme omitted, prefers-color-scheme: dark (use `window.matchMedia` mock) → 'dark'; light otherwise.
   - `const { result } = renderHook(useTheme, { wrapper: ThemeProvider })` (or a consumer component): calling `result.current.setTheme('dark')` flips `document.documentElement` data-theme to 'dark' and writes localStorage[storageKey] = 'dark'.
   - An invalid stored value (e.g. 'neon') falls back to defaultTheme.
   - Mock `window.matchMedia` and `localStorage` (jsdom provides localStorage; matchMedia must be mocked) in a beforeAll/beforeEach.

Conventions:
- JSDoc on ThemeProviderProps and ThemeProvider.
- TypeScript strict; no `any` without justification.
- Use the exact context from theme-context.ts; do not re-create it.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/theme — ThemeProvider.test.tsx plus 01.3's tests must pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/theme typecheck` passes.
- `pnpm --filter @starter/theme test` — all `ThemeProvider.test.tsx` cases pass (initial attribute, stored precedence, default fallback, OS fallback, setTheme flip + persistence, invalid stored fallback) and 01.3's context tests still pass.
- `pnpm lint` and `pnpm format:check` pass on the new files.
- Runtime assertion: after rendering `<ThemeProvider defaultTheme="dark">`, `document.documentElement.getAttribute('data-theme') === 'dark'`.

## Done criteria

- `ThemeProvider.tsx` implements the prop contract (defaultTheme, storageKey, root, themes, children) with JSDoc.
- Initial-theme resolution follows stored → defaultTheme → prefers-color-scheme → 'light'.
- `data-theme` is applied to the configured root element and updated on `setTheme`; `localStorage[storageKey]` is written.
- All test cases green; lint/format clean; typecheck clean.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- jsdom's `window.matchMedia` is not implemented — must be mocked; if a helper lib (e.g. `vitest-match-media`) is needed, add it as a devDep and log.
- React 19 `useSyncExternalStore` is a better fit for reading `matchMedia` — adopt it and log if you switch from `matchMedia` listener to a state-based approach.
- `root` as a function is awkward with effects/run-cleanup semantics — keep the function form but document the resolution timing; log if you drop the function variant.
- Avoiding a first-paint flash requires an inline script outside React — note it as a follow-up (not in scope for this substep) and log.
