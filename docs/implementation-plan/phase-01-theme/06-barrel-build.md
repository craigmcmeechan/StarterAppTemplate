# Phase 01 — Theme · Substep 01.6 — Barrel `index.ts` + build + typecheck

**Status:** not started
**Depends on:** 01.5
**Scope package:** `@starter/theme`

## Goal

Add the `index.ts` barrel that re-exports everything `@starter/theme` offers — the CSS entry, `ThemeProvider`, `useTheme`, the `ThemeContext`/`ThemeContextValue` types, the themes registry (`registerTheme`, `getThemes`, `isKnownTheme`, `getTheme`, `lightTheme`, `darkTheme`, `ThemeDefinition`) — then run `pnpm --filter @starter/theme build` to confirm tsup emits ESM + CJS + `.d.ts` into `dist/` and copies `tokens.css` and `base.css` into `dist/`. This closes Phase 01: the package is consumable by `@starter/ui-core` and the apps.

## Files

- `packages/theme/src/index.ts` — barrel: re-export `ThemeProvider` (from `ThemeProvider.tsx`), `useTheme` + `ThemeContext` + `ThemeContextValue` (from `theme-context.ts`), `registerTheme`, `getThemes`, `isKnownTheme`, `getTheme`, `lightTheme`, `darkTheme`, `ThemeDefinition` (from `themes.ts`). Side-effect import the CSS: `import './index.css';` so bundlers pick up tokens + base when a consumer imports the package (place the side-effect import first, with a comment).
- `packages/theme/src/index.test.ts` — (optional smoke test) assert the barrel exports the named symbols (`expect(typeof ThemeProvider).toBe('function')`, `expect(typeof useTheme).toBe('function')`, `expect(getThemes()).toContain('light')`).
- `packages/theme/package.json` — (edit only if needed) confirm the `exports` map resolves `.` → `dist/index.js` (with `types` → `dist/index.d.ts`), `./tokens.css` → `dist/tokens.css`, `./base.css` → `dist/base.css`; add `./index.css` → `dist/index.css` if you want the combined CSS entry separately.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo: the barrel + build verification for @starter/theme.

Read first (source of truth):
- docs/theming.md  (the barrel exports: ThemeProvider, useTheme, theme names, token helpers; CSS entry re-exported)
- docs/repository-structure.md  (packages/theme/src/index.ts)
- docs/implementation-plan/phase-01-theme/06-barrel-build.md  (this substep)
- packages/theme/src/ThemeProvider.tsx, theme-context.ts, themes.ts  (from 01.3–01.5 — re-export these)

Scope (do ONLY this): create the barrel index.ts + a smoke test, and run the build to confirm tsup emits everything. Specifically:
1. packages/theme/src/index.ts:
   - As the FIRST line, `import './index.css';` (side-effect import so tokens + base are bundled when a consumer imports '@starter/theme'). Add a comment explaining why it's first.
   - Then re-export from './theme-context': `useTheme`, `ThemeContext`, `ThemeContextValue`.
   - Re-export from './ThemeProvider': `ThemeProvider`, `ThemeProviderProps`.
   - Re-export from './themes': `registerTheme`, `getThemes`, `isKnownTheme`, `getTheme`, `lightTheme`, `darkTheme`, `ThemeDefinition`.
   - JSDoc header comment summarizing the package's public API.
2. packages/theme/src/index.test.ts (smoke test, Vitest):
   - Import the named symbols from the package entry (use '@starter/theme' or relative './index' — prefer the package name to exercise the exports map).
   - Assert ThemeProvider is a function, useTheme is a function, getThemes() contains 'light' and 'dark'.
3. If needed, edit packages/theme/package.json exports to add "./index.css" -> "./dist/index.css". Do NOT change the "." entry.

Conventions:
- JSDoc on the barrel's public surface (a header comment + rely on re-exported JSDoc).
- TypeScript strict; no `any` without justification.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/theme — index smoke test + all earlier tests pass)
- pnpm --filter @starter/theme build  (MUST succeed and MUST emit dist/index.js, dist/index.cjs, dist/index.d.ts, AND dist/tokens.css + dist/base.css + dist/index.css)
- pnpm lint
- pnpm format:check

Verify and explicitly report in your diff summary that the CSS files (tokens.css, base.css, index.css) are present in dist/ after build. If tsup did not copy them, that is a deviation — say so explicitly.

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, build artifacts list, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm --filter @starter/theme typecheck` passes.
- `pnpm --filter @starter/theme test` — the barrel smoke test passes alongside all earlier (01.3/01.4/01.5) tests.
- `pnpm --filter @starter/theme build` succeeds and emits to `dist/`: `index.js` (ESM), `index.cjs` (CJS), `index.d.ts`, `tokens.css`, `base.css`, `index.css`. List the `dist/` contents in the report.
- `pnpm lint` and `pnpm format:check` pass on the new/changed files.
- `pnpm -r typecheck` does not regress other workspaces.

## Done criteria

- `index.ts` exists and re-exports `ThemeProvider`, `ThemeProviderProps`, `useTheme`, `ThemeContext`, `ThemeContextValue`, `registerTheme`, `getThemes`, `isKnownTheme`, `getTheme`, `lightTheme`, `darkTheme`, `ThemeDefinition`, with the side-effect CSS import first.
- `pnpm --filter @starter/theme build` succeeds and the CSS files are present in `dist/`.
- All theme-package tests green; lint/format clean; `pnpm -r typecheck` green.
- The package is ready to be consumed by `@starter/ui-core` (Phase 02) and the apps.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- tsup does not copy `.css` files by default — the 01.1 `copy` config must handle it; if it doesn't, switch to an esbuild `onResolve`/`onLoad` plugin or a postbuild `cp` in the `build` script and log.
- The side-effect `import './index.css'` in the barrel causes tree-shaking issues for consumers that only want the TS API — if so, split CSS into a separate subpath export (`./styles`) and keep `.` CSS-free; log the change.
- The `exports` map needs a `./styles.css` or `./index.css` subpath for direct CSS imports — add it and log.
- ESM/CJS dual emission produces a `dist/index.js` (ESM) and `dist/index.cjs` (CJS) — confirm naming matches the 01.1 `tsup.config.ts` `format: ['esm','cjs']`; log if the CJS file name differs.
