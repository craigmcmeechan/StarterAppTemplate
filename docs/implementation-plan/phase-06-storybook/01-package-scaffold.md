# Phase 06 — storybook · Substep 06.1 — Package scaffold

**Status:** not started
**Depends on:** 05.6, 04.14, 01.6
**Scope package:** `@starter/storybook`

## Goal

Create the `@starter/storybook` package skeleton: `package.json` with Storybook 8 + the `@storybook/react-vite` builder, the essentials/interactions/a11y addons, and `storybook` / `@storybook/react` / `@storybook/react-vite` / `vite` devDeps; `storybook` (`storybook dev -p 6006`) and `build-storybook` (`storybook build`) scripts; a `tsconfig.json` extending `@starter/tsconfig/web.json`. This substep only stands the package up — no `.storybook/main.ts` or `preview.tsx` yet (those land in 06.2 and 06.3). Done = `pnpm install` links the package and `pnpm --filter @starter/storybook exec tsc --noEmit` (or the workspace typecheck) passes on an empty-but-valid Storybook package.

## Files

- `packages/storybook/package.json` — `name: "@starter/storybook"`, `private: true`; `scripts.storybook: "storybook dev -p 6006"`, `scripts.build-storybook: "storybook build"`; devDeps `storybook` (8.x), `@storybook/react`, `@storybook/react-vite`, `@storybook/addon-essentials`, `@storybook/addon-interactions`, `@storybook/addon-a11y`, `vite`; deps `@starter/theme`, `@starter/ui-core`, `@starter/ui-ribbon`, `@starter/ui-spec` (so stories and the docs page can import components + specs).
- `packages/storybook/tsconfig.json` — extends `@starter/tsconfig/web.json`; includes `.storybook/**/*` (and any `src/**/*` if helper TS is added in later substeps); jsx `react-jsx`; `types` includes `node` and `vite/client` as needed.
- `packages/storybook/.storybook/.gitkeep` — placeholder so the `.storybook` directory exists for 06.2/06.3 (optional; can be omitted if 06.2 lands in the same PR).

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/storybook section)
- docs/storybook.md  (THE primary source: Storybook 8 + Vite builder, addons, single catalog)
- docs/architecture.md
- docs/implementation-plan/phase-06-storybook/01-package-scaffold.md  (this substep)

Scope (do ONLY this):
1. Create packages/storybook/package.json:
   - name "@starter/storybook", private true, version "0.0.0", type "module".
   - scripts: "storybook": "storybook dev -p 6006", "build-storybook": "storybook build".
   - devDependencies: storybook ^8.x, @storybook/react ^8.x, @storybook/react-vite ^8.x,
     @storybook/addon-essentials ^8.x, @storybook/addon-interactions ^8.x,
     @storybook/addon-a11y ^8.x, vite ^5.x (match the workspace's Vite version).
   - dependencies: @starter/theme, @starter/ui-core, @starter/ui-ribbon, @starter/ui-spec
     (use workspace:* or the repo's convention from docs/repository-structure.md).
2. Create packages/storybook/tsconfig.json extending @starter/tsconfig/web.json,
   including ".storybook/**/*" and (if present) "src/**/*". jsx react-jsx. Add "vite/client"
   and "node" to types as needed. Do NOT create main.ts/preview.tsx here — those are 06.2/06.3.
3. (Optional) create packages/storybook/.storybook/.gitkeep so the directory exists.

Conventions:
- Storybook 8 flat structure (one .storybook/ folder, not per-package).
- JSDoc on any TS helpers you add (none expected in this substep).
- TypeScript strict; no `any` without justification.
- Exact package names + folder layout from docs/repository-structure.md.

When done, run and report results for:
- pnpm install
- pnpm -r typecheck
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any
deviation from the plan with a one-line reason. If you deviated, say so explicitly so the
orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm install` succeeds and links `@starter/storybook` into the workspace (no peer-dep errors for Storybook 8).
- `pnpm -r typecheck` passes for `@starter/storybook` (the empty package's tsconfig extends `@starter/tsconfig/web.json` cleanly).
- `pnpm lint` passes on `packages/storybook`.
- `pnpm format:check` passes on `packages/storybook`.
- `packages/storybook/package.json` `scripts.storybook` and `scripts.build-storybook` resolve to the installed `storybook` bin (`pnpm --filter @starter/storybook exec storybook --version` prints 8.x).

## Done criteria

- `packages/storybook/package.json` exists with Storybook 8 + `@storybook/react-vite` builder, the three addons, both scripts, and the `@starter/{theme,ui-core,ui-ribbon,ui-spec}` deps.
- `packages/storybook/tsconfig.json` extends `@starter/tsconfig/web.json` and parses.
- `pnpm install` / typecheck / lint / format:check all green.
- No `.storybook/main.ts` or `.storybook/preview.tsx` created here (deferred to 06.2/06.3).
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- Storybook 8 requires a Node version outside the pinned 20 LTS — fall back to Storybook 7.x and log (unlikely; 8.x supports Node 18/20).
- `@storybook/addon-themes` (mentioned in `docs/storybook.md`) supersedes a hand-rolled theme-switcher — if so, prefer it in 06.3 and note it here (no addon in this substep's package.json beyond essentials/interactions/a11y unless the implementer adds `@storybook/addon-themes` and logs the deviation).
- Vite 5 vs Vite 6 mismatch with `@storybook/react-vite` — pin the Vite version Storybook 8 supports and log.
