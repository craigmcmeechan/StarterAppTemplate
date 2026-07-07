# Phase 06 — storybook · Substep 06.2 — `.storybook/main.ts` (Vite builder, addons, story globs)

**Status:** not started
**Depends on:** 06.1
**Scope package:** `@starter/storybook`

## Goal

Create `.storybook/main.ts` configuring Storybook 8 with the `@storybook/react-vite` framework, the addons (`@storybook/addon-essentials`, `@storybook/addon-interactions`, `@storybook/addon-a11y`), and — crucially — the `stories` globs that pull story files from the **sibling UI packages** by relative path from `packages/storybook/.storybook/` (e.g. `../../ui-core/src/**/*.stories.@(ts|tsx)`, `../../ui-ribbon/src/**/*.stories.@(ts|tsx)`). Plus framework + docs configuration. This is what makes `@starter/storybook` a single catalog aggregating every UI package's stories — no per-package Storybook. Done = `pnpm --filter @starter/storybook storybook` starts and the Storybook loader resolves the globs without "No stories loaded" (the actual story-rendering smoke is 06.5, but the config must be valid here).

## Files

- `packages/storybook/.storybook/main.ts` — Storybook 8 config: `framework: '@storybook/react-vite'`; `stories: ['../../ui-core/src/**/*.stories.@(ts|tsx)', '../../ui-ribbon/src/**/*.stories.@(ts|tsx)']` (relative from `.storybook/`); `addons: ['@storybook/addon-essentials', '@storybook/addon-interactions', '@storybook/addon-a11y']`; `docs` config (e.g. `docs.autodocs: 'tag'` or `true` so every tagged story gets a docs page — the custom docs template lands in 06.4); any Vite-vite config needed (e.g. resolving workspace package imports). Add a comment that future UI packages are added by appending their glob to `stories`.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/storybook.md  (THE primary source: story glob configuration section, addons list)
- docs/repository-structure.md  (packages/storybook + the ui-core/ui-ribbon story locations)
- docs/implementation-plan/phase-06-storybook/02-main-stories-globs.md  (this substep)

Scope (do ONLY this):
1. Create packages/storybook/.storybook/main.ts (Storybook 8 config):
   - framework: '@storybook/react-vite' (or the object form { name: '@storybook/react-vite' }).
   - stories: array of globs RELATIVE TO packages/storybook/.storybook/, pointing at sibling UI packages:
       '../../ui-core/src/**/*.stories.@(ts|tsx)',
       '../../ui-ribbon/src/**/*.stories.@(ts|tsx)'
     Add a comment: // add future UI packages here
   - addons: ['@storybook/addon-essentials', '@storybook/addon-interactions', '@storybook/addon-a11y'].
   - docs: configure autodocs so every component gets a docs page (e.g. docs.autodocs: 'tag' or true).
     The custom docs TEMPLATE itself lands in 06.4 — here just enable autodocs.
   - If @storybook/addon-themes is in package.json (06.1 deviation), add it to addons here instead of
     a hand-rolled switcher in 06.3 — but only if it was added. Default: do NOT add addon-themes here.
   - vite: () => ({}) config only if needed to resolve workspace deps; omit if not needed.
2. Do NOT create preview.tsx (that is 06.3) or any docs page component (that is 06.4).

Conventions:
- Storybook 8 flat structure — one .storybook/ folder in @starter/storybook, NOT per-package.
- JSDoc on any exported helper TS (main.ts is config; a top-of-file JSDoc comment is sufficient).
- TypeScript strict; no `any` without justification.
- Globs MUST be relative from packages/storybook/.storybook/ (the docs/storybook.md examples are
  written from packages/storybook/.storybook/ — verify the `../../` prefix reaches packages/ui-core/src).

When done, run and report results for:
- pnpm -r typecheck
- pnpm lint
- pnpm format:check
- (optional smoke, no failure required at this substep) pnpm --filter @starter/storybook storybook
  for a few seconds — confirm it boots and prints "Loading config" for the glob paths, then kill it.

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any
deviation from the plan with a one-line reason. If you deviated, say so explicitly so the
orchestrator can log a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/storybook` (main.ts typechecks against `@storybook/types` / `StorybookConfig`).
- `pnpm lint` passes on `packages/storybook/.storybook/main.ts`.
- `pnpm format:check` passes.
- **Glob validity (smoke):** `pnpm --filter @starter/storybook storybook` boots without a "No stories loaded" error and the sidebar/lists resolves at least one story file from `ui-core` and one from `ui-ribbon` (full "all stories discovered" assertion is 06.5, but the globs must match real files here — if 04.14/05.6 have not landed yet, the globs still must be syntactically valid and Storybook must not error on config load).
- The `stories` array uses paths relative to `packages/storybook/.storybook/` that actually reach `packages/ui-core/src/` and `packages/ui-ribbon/src/` (verify by `ls`/glob expansion).

## Done criteria

- `packages/storybook/.storybook/main.ts` exists with the `@storybook/react-vite` framework, the three addons, and the two story globs (ui-core, ui-ribbon) using correct relative paths.
- A top-of-file comment notes where to add future UI package globs.
- `docs.autodocs` enabled (so 06.4's custom docs template has a docs page to attach to).
- typecheck / lint / format:check green; Storybook config loads without error.
- No `preview.tsx` or docs-page component created here.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- `docs/storybook.md` lists `@storybook/addon-themes` in its example addons — if the team adopts it (vs. a hand-rolled theme-switcher in 06.3), add it to `addons` here and log the deviation; 06.3 then configures it instead of a custom toolbar glyph.
- Storybook 8 changes the `stories` glob syntax or the `framework` value shape (e.g. requires the object form `{ name: '@storybook/react-vite', options: {} }`) — use the form Storybook 8 expects and log.
- A glob fails to resolve because `ui-ribbon` stories haven't landed yet (Phase 05 not done) — keep the glob in place (forward-looking); the boot-smoke in 06.5 is the gate, not this substep.
