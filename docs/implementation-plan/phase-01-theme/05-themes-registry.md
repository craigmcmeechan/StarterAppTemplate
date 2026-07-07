# Phase 01 — Theme · Substep 01.5 — Themes registry (light/dark + custom API)

**Status:** not started
**Depends on:** 01.4
**Scope package:** `@starter/theme`

## Goal

Add `themes.ts`: the registry of theme names and the custom-theme registration API. Light and dark are built-in; apps can register additional themes (each a set of token overrides applied under a `[data-theme='<name>']` selector) at runtime/build time. This substep wires the registry into `ThemeProvider` (so `themes` in context reflects registered names) and provides tests for registration, lookup, and the built-in set.

## Files

- `packages/theme/src/themes.ts` — `ThemeDefinition` type (`name: string` + optional `overrides`/metadata), `registerTheme(def: ThemeDefinition): void` (adds to the registry, warns/no-ops on duplicate name), `getThemes(): readonly string[]` (registered names, light + dark always present), `isKnownTheme(name): boolean`, and the built-in `lightTheme`/`darkTheme` definitions exported for reuse.
- `packages/theme/src/themes.test.ts` — Vitest tests: built-in light/dark are present by default; `registerTheme` adds a custom theme; duplicate registration is a no-op (with a console.warn spy assertion); `isKnownTheme` returns true for registered names; `getThemes` returns a readonly snapshot that cannot mutate the internal registry.
- `packages/theme/src/ThemeProvider.tsx` — (edit) wire `themes` default to `getThemes()` and validate `setTheme`/initial theme against the registry via `isKnownTheme`; an unknown initial theme falls back to `defaultTheme`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the themes registry + custom-theme registration API for @starter/theme.

Read first (source of truth):
- docs/theming.md  (light and dark ship built-in; custom themes registered via themes.ts as token overrides under [data-theme='<name>']; switching is instant and persisted)
- docs/repository-structure.md  (packages/theme/src/themes.ts)
- docs/implementation-plan/phase-01-theme/05-themes-registry.md  (this substep)
- packages/theme/src/ThemeProvider.tsx  (from 01.4 — wire its `themes` default to the registry)

Scope (do ONLY this): create themes.ts + tests, and make a small edit to ThemeProvider.tsx to use the registry. Do NOT touch tokens.css (custom theme token overrides are applied by extending tokens.css in the consuming app; this substep only registers names + metadata). Specifically:
1. packages/theme/src/themes.ts:
   - Export `ThemeDefinition` type: `{ name: string; overrides?: Record<string, string>; }` (overrides are token-name -> value, informational; the actual CSS is added by extending tokens.css in the app). Add JSDoc.
   - Export `lightTheme` and `darkTheme` constant definitions (`{ name: 'light' }`, `{ name: 'dark' }`).
   - Internal registry: a `Map<string, ThemeDefinition>` seeded with light + dark.
   - `registerTheme(def: ThemeDefinition): void` — if `def.name` already exists, console.warn and return (no throw). Else add. JSDoc.
   - `getThemes(): readonly string[]` — returns `[...registry.keys()]` (a fresh readonly array each call so callers cannot mutate internal state).
   - `isKnownTheme(name: string): boolean`.
   - `getTheme(name): ThemeDefinition | undefined`.
2. packages/theme/src/themes.test.ts (Vitest):
   - `getThemes()` initially contains 'light' and 'dark'.
   - `registerTheme({ name: 'solarized' })` then `getThemes()` includes 'solarized'; `isKnownTheme('solarized')` is true.
   - Registering a duplicate name: `registerTheme({ name: 'light' })` does not throw, calls `console.warn`, and `getThemes()` still has exactly one 'light'.
   - `getThemes()` returns a readonly snapshot: mutating the returned array does not affect subsequent calls (return a fresh array).
3. Edit packages/theme/src/ThemeProvider.tsx:
   - Default `themes` prop becomes `getThemes()` (imported from themes.ts).
   - Initial-theme resolution and `setTheme` validate against `isKnownTheme`; an unknown stored value falls back to `defaultTheme`; `setTheme` for an unknown name is a no-op (or warns).
   - Keep all 01.4 behavior intact; the 01.4 test suite must still pass.

Conventions:
- JSDoc on all public functions, types, and exported constants.
- TypeScript strict; no `any` without justification.
- Registry internals are module-private; only the exported functions are public.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/theme — themes.test.ts, ThemeProvider.test.tsx, theme-context.test.tsx all pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/theme typecheck` passes.
- `pnpm --filter @starter/theme test` — `themes.test.ts` passes (built-ins present, registration adds, duplicate no-ops with warn, readonly snapshot); 01.3 and 01.4 tests still green.
- `pnpm lint` and `pnpm format:check` pass on the new/changed files.
- Behavior: `ThemeProvider` with no `themes` prop now exposes `['light','dark']` from the registry; registering a custom theme before render makes it appear in `useTheme().themes`.

## Done criteria

- `themes.ts` exports `ThemeDefinition`, `registerTheme`, `getThemes`, `isKnownTheme`, `getTheme`, `lightTheme`, `darkTheme` with JSDoc.
- Light and dark are present by default; duplicate registration is a safe no-op with a warning.
- `ThemeProvider` uses the registry as its `themes` default and validates theme names against it.
- All tests green; lint/format clean; typecheck clean.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- Custom-theme `overrides` semantics: `docs/theming.md` says custom overrides are applied by extending `tokens.css` in the app, so `overrides` here is informational metadata — if a reviewer expects runtime CSS injection, log the decision to keep it metadata-only.
- Module-level registry is a singleton (fine for a browser bundle) — if SSR or test isolation requires per-instance state, refactor to a class/factory and log.
- Duplicate-name policy: warn-and-no-op vs throw — warn is chosen to avoid crashing apps on hot-reload; log if throw is required by review.
