# Phase 01 — Theme · Substep 01.3 — Theme context + `useTheme()` hook

**Status:** not started
**Depends on:** 01.2
**Scope package:** `@starter/theme`

## Goal

Create the React context that carries the active theme name and the available themes, plus the `useTheme()` hook consumers call to read/switch the theme. This substep delivers the context, the hook, their TypeScript types, and Vitest + Testing Library tests — but **not** the `ThemeProvider` component itself (that lands in 01.4 and is what actually populates this context). The hook must throw a clear error when used outside a provider so misuse fails fast.

## Files

- `packages/theme/src/theme-context.ts` — `ThemeContext` (React context with `theme: string`, `themes: readonly string[]`, `setTheme: (name: string) => void`), a sensible default value (or `undefined` sentinel), and the `useTheme()` hook which throws `useTheme must be used within a ThemeProvider` when context is undefined.
- `packages/theme/src/theme-context.test.tsx` — Vitest + Testing Library tests: (a) `useTheme` throws when rendered outside a provider (assert the thrown error message); (b) a stub provider passing a known value is read correctly via the hook; (c) `setTheme` callback wired through the stub propagates the call.
- `packages/theme/src/test-setup.ts` — (if not already added in 01.1) imports `@testing-library/jest-dom` so matchers like `toBeInTheDocument` are available; otherwise ensure 01.1's setup file is referenced.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the React context + useTheme hook for @starter/theme.

Read first (source of truth):
- docs/theming.md  (useTheme signature: { theme, themes, setTheme }; theme is the current name; themes is available names; setTheme(name) switches)
- docs/repository-structure.md  (packages/theme/src/theme-context.ts)
- docs/implementation-plan/phase-01-theme/03-theme-context.md  (this substep)

Scope (do ONLY this): create the theme context + useTheme hook + tests. Do NOT create ThemeProvider (next substep) and do NOT touch tokens.css/base.css. Specifically:
1. packages/theme/src/theme-context.ts:
   - Export `ThemeContextValue` type: `{ theme: string; themes: readonly string[]; setTheme: (name: string) => void }`.
   - Create `ThemeContext = createContext<ThemeContextValue | undefined>(undefined)`.
   - Export `useTheme(): ThemeContextValue` that reads the context and throws `useTheme must be used within a ThemeProvider` (Error) when undefined.
   - JSDoc on the type, the context, and the hook.
2. packages/theme/src/theme-context.test.tsx:
   - Test: rendering a component that calls useTheme() with NO provider above it throws the expected Error (use a boundary or `expect(() => render(<Consumer/>)).toThrow(...)`).
   - Test: a stub provider (a small component that renders `<ThemeContext.Provider value={{theme:'dark', themes:['light','dark'], setTheme}}>` wrapping a consumer) exposes `theme === 'dark'` and `themes` containing both names.
   - Test: calling `setTheme('light')` from the consumer invokes the stub's setTheme with `'light'`.
   - Use Vitest + @testing-library/react. jsdom environment is configured in 01.1's vitest.config.ts.

Conventions:
- JSDoc on all public functions, types, and React component props.
- TypeScript strict; no `any` without justification. `themes` is `readonly string[]`.
- Exact package names + folder layout from docs/repository-structure.md.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/theme — the new test file must pass)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/theme typecheck` passes (context + hook + test file compile).
- `pnpm --filter @starter/theme test` — `theme-context.test.tsx` passes all three cases (throws outside provider, reads stub value, setTheme propagates).
- `pnpm lint` and `pnpm format:check` pass on the new files.

## Done criteria

- `theme-context.ts` exports `ThemeContextValue`, `ThemeContext`, and `useTheme()` with JSDoc.
- `useTheme()` throws the documented error when used outside a provider.
- Three test cases green; lint/format clean; typecheck clean.
- No `ThemeProvider` implementation added in this substep (deferred to 01.4).
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- React 19 changes context `defaultValue` behavior or requires a different provider shape — adapt and log.
- Testing Library's `render` swallows the thrown error in a render-phase boundary — use `expect(...).toThrow` around a render that throws synchronously, or capture via an error boundary; log if the assertion approach changes.
- `readonly string[]` conflicts with downstream consumers expecting a mutable array — keep it readonly at the boundary and log if a consumer needs a copy.
