# Phase 07 — web · Substep 07.2 — Theme + registry wiring

**Status:** not started
**Depends on:** 07.1, 04.14, 05.6, 01.6
**Scope package:** `apps/web`

## Goal

Wrap the app root in `@starter/theme`'s `ThemeProvider` and import `@starter/ui-core` and `@starter/ui-ribbon` once in `src/main.tsx` so their components self-register into the `@starter/ui-renderer` registry (import side effects, per `docs/schema-driven-ui.md`). Smoke-render a `Button` from `ui-core` directly in `App.tsx` to prove both the theme is applied (CSS variables resolve) and the registry contains at least one component. No `SchemaUI` yet — that is 07.3.

## Files

- `apps/web/package.json` — add workspace deps `@starter/theme`, `@starter/ui-core`, `@starter/ui-ribbon`, `@starter/ui-renderer`, `@starter/ui-spec` (all `workspace:*`).
- `apps/web/src/main.tsx` — add `import '@starter/ui-core'; import '@starter/ui-ribbon';` before rendering so the registry is populated; keep `React.StrictMode` + `<App />`.
- `apps/web/src/App.tsx` — wrap content in `<ThemeProvider>`. Render a single `<Button>` from `@starter/ui-core` as a smoke test (not via `SchemaUI` — direct import). Include a JSDoc docblock.
- `apps/web/src/App.test.tsx` — Vitest + Testing Library test asserting the `Button` renders and the theme provider supplies the expected default theme (e.g. `light`) via `useTheme()` or by inspecting a CSS variable on the rendered tree. (Add Vitest deps + jsdom env if not already present in `apps/web`.)

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/architecture.md  (apps/web dep graph; UI package self-registration)
- docs/theming.md  (ThemeProvider, useTheme, tokens, CSS variables)
- docs/schema-driven-ui.md  (registry populated by importing ui-core/ui-ribbon)
- docs/repository-structure.md  (apps/web folder layout, deps list)
- docs/implementation-plan/phase-07-web/02-theme-and-registry-wiring.md  (this substep)

Scope (do ONLY this):
1. In apps/web/package.json add workspace:* deps on @starter/theme, @starter/ui-core, @starter/ui-ribbon, @starter/ui-renderer, @starter/ui-spec. Run pnpm install.
2. In apps/web/src/main.tsx, import '@starter/ui-core' and '@starter/ui-ribbon' BEFORE the createRoot call so their modules load and self-register their components into the ui-renderer registry. Do NOT import the registry here — the side-effect imports are enough.
3. In apps/web/src/App.tsx, wrap the rendered tree in <ThemeProvider> (from @starter/theme) with the default theme, and render a single <Button> imported directly from @starter/ui-core as a smoke render. Add JSDoc on App.
4. Add a Vitest + Testing Library test (apps/web/src/App.test.tsx) that:
   - renders <App> and asserts the Button's text/role appears,
   - asserts ThemeProvider applied the default theme (e.g. the data-theme attribute or a resolved CSS variable is present) — use whatever surface docs/theming.md documents.
5. Add Vitest + jsdom + @testing-library/react + @testing-library/jest-dom devDeps to apps/web/package.json if not present. Add a vitest config (apps/web/vitest.config.ts or inline in vite.config.ts via the `test` key) using the jsdom environment.

Conventions:
- JSDoc on all public functions, types, and React component props.
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.
- Do NOT use <SchemaUI> in this substep — that is 07.3. The smoke render must use a direct component import.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for web — must run the new App.test.tsx)
- pnpm --filter web lint
- pnpm --filter web format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly.
```

## Test plan

- `pnpm --filter web typecheck` passes.
- `pnpm vitest run` for `web` — `App.test.tsx` passes: `Button` renders, default theme is applied.
- `pnpm --filter web lint` — no errors.
- `pnpm --filter web format:check` — affected files formatted.
- Runtime smoke: `pnpm --filter web dev` renders the `Button` with theme tokens applied (no unstyled fallback).

## Done criteria

- `apps/web` declares workspace deps on the five UI packages; `pnpm install` resolves them.
- `src/main.tsx` imports `@starter/ui-core` and `@starter/ui-ribbon` for their registry side effects.
- `<App>` is wrapped in `<ThemeProvider>` and renders a `Button`.
- `App.test.tsx` green; typecheck/lint/format:check clean.
- No `<SchemaUI>` introduced yet.
- No deviation, OR a `PLANVARIATIONS.md` entry logged.

## Variation triggers

- `ThemeProvider` API differs from what `docs/theming.md` describes (e.g. requires a `themes` prop or a `defaultTheme` string) — follow the doc's actual surface and log if you had to deviate.
- `@starter/ui-core` does not export a `Button` (Phase 04 named it differently) — use whatever atom the package actually exports and log the rename.
- Vitest + jsdom not yet wired into `apps/web` — add the config and log only if the chosen setup diverges from the repo's Vitest base (Phase 00.6).
