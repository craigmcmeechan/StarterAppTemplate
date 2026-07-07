# Plan Variations

This file records every **deviation from the documented implementation plan** (`docs/implementation-plan/`) that occurs during a code substep. A variation is logged by the orchestrator **only** when a substep could not be completed as planned and the implementation differs from the substep file's Goal/Files/Test plan.

After a variation is logged, a **review sub-agent** updates affected **unstarted** substep files to reflect the new reality, and those doc changes are committed before the next code substep proceeds.

## Format

```
### PV-<NNN> — <substep id> — <short title>
- **Date:** YYYY-MM-DD
- **Substep:** phase-XX/NN-name
- **What changed:** <concrete description of how the implementation differs from the plan>
- **Why:** <reason — tool constraint, unexpected dependency, better approach, etc.>
- **Affected downstream substeps:** <list of unstarted substep ids that need updating>
- **Disposition:** <what the review sub-agent changed in those substep files, and the doc commit hash>
```

## Log

### PV-001 — 00.3 — eslint-config build shape & tsconfig extends resolution

- **Date:** 2026-07-08
- **Substep:** phase-00/03-eslint-config-package
- **What changed:**
  1. `@starter/eslint-config` is built **ESM-only** (tsup `format: esm` + dts), not ESM+CJS as the plan stated. The exports map exposes only `import` + `types` conditions.
  2. Added devDependencies not listed in the substep: `@eslint/eslintrc` (for `FlatCompat`), `@types/node` (required because `@starter/tsconfig/node.json` declares `types: ["node"]`), and `@starter/tsconfig` as `workspace:*` (so `tsconfig.json` can `extends` it). Added `tsup.config.ts` and `src/env.d.ts` build files.
  3. `eslint-plugin-react` and `eslint-plugin-jsx-a11y` are loaded via `FlatCompat.extends('plugin:...')` because they ship no native flat-config export; `react-hooks`/`react-refresh` use native flat `configs.recommended`.
  4. `src/index.ts` default export is a `{ base, web, node, reactLibrary }` catalog object (named array re-exports), not a flat-config array.
  5. **Fix to a prior substep (00.2):** `@starter/tsconfig/package.json` exports now also expose the raw `./base.json`, `./web.json`, `./node.json`, `./react-library.json`, `./tauri.json` subpaths. Without this, `extends "@starter/tsconfig/react-library.json"` (the form used in downstream substep plans) would not resolve under `moduleResolution: bundler`, because the original exports map only exposed the extension-less subpaths.
- **Why:** (1) `FlatCompat({ baseDirectory: import.meta.dirname })` is used to resolve legacy `plugin:*` presets; `import.meta.dirname` is empty in CJS output, so a CJS preset would fail to locate plugins at runtime. ESLint 9 flat config is ESM-first, making ESM-only the clean choice. (2)/(3) Required to make the presets resolve and typecheck. (4) A catalog barrel better matches "barrel re-exporting the presets (default + named)". (5) Makes both `extends` forms (`@starter/tsconfig/node` and `@starter/tsconfig/node.json`) resolve, so downstream plans need no edits.
- **Affected downstream substeps:** None require plan edits. ESM-only is specific to `@starter/eslint-config` (other packages may still build ESM+CJS as planned; no consumer needs CJS from this package). The tsconfig exports fix is additive, so substeps 01.1–05.1 etc. that say `extends "@starter/tsconfig/<base>.json"` work as-written. A recurring implementer detail (packages extending `@starter/tsconfig/*` must add it as a `workspace:*` devDep, and those extending `node.json` must add `@types/node`) is noted here for awareness; sub-agents will resolve it naturally during their scaffold substeps.
- **Disposition:** No review sub-agent dispatched — no unstarted substep files need updating (variation is self-contained to 00.3 + an additive fix to 00.2's exports). Committed with 00.3.

### PV-002 — 00.5 — root `lint` stays `eslint .`; env.d.ts ambient-declaration regression fix

- **Date:** 2026-07-08
- **Substep:** phase-00/05-turbo-and-root-tsconfig
- **What changed:**
  1. The root `lint` script is kept as `eslint .` (the 00.4 form), NOT switched to `turbo run lint` as the plan's Files/prompt specified. `dev`/`build`/`test`/`typecheck` ARE switched to `turbo run <task>`; `format`/`format:check` stay as direct `prettier`. The `lint` task remains defined in `turbo.json` for future per-package use.
  2. **Fix to a prior substep (00.4, originating in 00.3):** `packages/eslint-config/src/env.d.ts` was edited. 00.4's `consistent-type-imports` fix moved `import type { Linter } from 'eslint'` to the **top level** of `env.d.ts`, which turned the file into a module and converted `declare module 'eslint-config-prettier'` from a true ambient module declaration into a no-op augmentation (the plugin ships no `.d.ts`). This made `@starter/eslint-config`'s `tsc --noEmit` fail with `TS7016: Could not find a declaration file for module 'eslint-config-prettier'` — a latent regression that 00.5's `turbo run typecheck` surfaced (00.3/00.4 had only run typecheck on the package in isolation, where it appeared green; the broken declaration only manifested once turbo ran it in the repo context). The fix moves the `import type { Linter }` _inside_ the `declare module` block so the file stays an ambient script and the declaration is a true ambient module. `tsc --noEmit` is now green.
- **Why:** (1) `turbo run lint` is a no-op today (no workspace defines a `lint` script yet), which would silently drop lint coverage on `packages/eslint-config/src`. The root `eslint.config.mjs` is a single flat config with per-glob overlays (apps/web → react-library, apps/api → node, etc.) that already lints the **entire repo** from root via `eslint .`; per-package `lint` scripts are therefore redundant for correctness. Keeping `lint: eslint .` preserves immediate, comprehensive lint coverage and matches how the gates (`pnpm lint`) are meant to run. (2) Restores typecheck correctness; without it `pnpm typecheck` is red.
- **Affected downstream substeps:** None require plan edits. Downstream scaffold substeps (01.1+) already instruct adding a per-package `lint: "eslint ."` script AND a per-package `eslint.config.mjs` extending the relevant `@starter/eslint-config` preset (e.g. 01.1 Files line 13/17, prompt line 34/40). So `pnpm --filter <pkg> lint` and `turbo run lint` work for every package; the root `lint: eslint .` is a complementary repo-wide pass (uses the root `eslint.config.mjs` with per-glob overlays), not a replacement for per-package lint. The `turbo.json` `lint` task remains and is populated as packages add `lint` scripts. Substep test plans that say `pnpm lint` (root) or `pnpm --filter <pkg> lint` both work as-written.
- **Disposition:** No review sub-agent dispatched — no unstarted substep file needs editing to remain correct (scaffold substeps already add per-package lint scripts/configs; the root `eslint .` pass is additive). Committed with 00.5.

### PV-003 — 00.6 — root `test` stays `vitest run`; workspace globs forward-looking

- **Date:** 2026-07-08
- **Substep:** phase-00/06-vitest-base
- **What changed:**
  1. The root `test` script is `vitest run` (NOT `turbo run test` as the plan's Files/prompt specified). `test:watch` is `vitest`. This is the same class of decision as PV-002's `lint`: `turbo run test` is a no-op today (no workspace defines a `test` script yet) and would NOT run the root `sanity.test.ts`, failing the substep's Done criterion ("`pnpm test` runs the sanity test and passes"). `vitest run` executes the root workspace project (sanity) now and will pick up package projects as they gain `vitest.config.ts`.
  2. `vitest.workspace.ts` lists `packages/*` and `apps/*` as string entries, but under Vitest 4 these are no-ops today: Vitest resolves a string workspace entry by looking for a `vitest.config.ts`/`vite.config.ts` in the matched directory, and silently skips directories that have none. Only the explicit `root` project (which `include`s `sanity.test.ts`) runs today. `test.passWithNoTests: true` is set in the base config so future packages without tests don't fail the run. The `packages/*`/`apps/*` entries remain as forward-looking placeholders.
- **Why:** (1) Makes `pnpm test` actually run tests from day 1 (sanity now; package tests as scaffolds land) instead of being a silent no-op. (2) Forward-looking workspace globs require no maintenance — once a scaffold substep adds `packages/<x>/vitest.config.ts`, that package is auto-discovered.
- **Affected downstream substeps:** None require plan edits. Downstream scaffold substeps (01.1+) already instruct adding a per-package `test: "vitest run"` script and a `vitest.config.ts` extending the root base. Once present, `pnpm --filter <pkg> test`, `turbo run test`, and the `packages/*` workspace glob all pick the package up. The root `vitest run` is a complementary repo-wide pass, not a replacement. Substep test plans that say `pnpm test` (root) or `pnpm --filter <pkg> test` both work as-written.
- **Disposition:** No review sub-agent dispatched — no unstarted substep file needs editing to remain correct (scaffold substeps already add per-package test scripts/configs; the root `vitest run` pass and workspace globs are additive). Committed with 00.6.

### PV-004 — 00.7 — CI runs root scripts, not `turbo run lint test`

- **Date:** 2026-07-08
- **Substep:** phase-00/07-ci-skeleton
- **What changed:**
  1. The CI quality-gate step runs `pnpm typecheck && pnpm lint && pnpm test && pnpm build` instead of the plan's literal `pnpm exec turbo run typecheck lint test build`. (`pnpm typecheck` = `turbo run typecheck`, `pnpm build` = `turbo run build` — those are still turbo. `pnpm lint` = `eslint .` and `pnpm test` = `vitest run` — the root-level passes.) A separate `pnpm exec turbo run build-storybook` step with `continue-on-error: true` covers the not-yet-existing storybook task.
  2. `turbo.json` gained a top-level `globalEnv: ["TURBO_TOKEN", "TURBO_TEAM"]` so remote-cache env vars participate in cache keys (additive; matches the plan's "ensure turbo.json has globalEnv" note).
- **Why:** Direct consequence of PV-002/PV-003: the root `lint` and `test` scripts are NOT turbo tasks (`eslint .` and `vitest run`), so `turbo run lint test` would be a silent no-op in CI that validates nothing. Calling the root scripts runs the actual gates (repo-wide eslint, vitest sanity + package tests, turbo typecheck/build). Verified locally: typecheck, lint, test, build all green; `turbo run build-storybook` is "No tasks executed" (expected until Phase 06).
- **Affected downstream substeps:** None require plan edits. As packages gain per-package `lint`/`test` scripts (per their scaffolds), `pnpm lint` (`eslint .`) and `pnpm test` (`vitest run` workspace mode) already cover them repo-wide; the CI command need not change. The `build-storybook` step's `continue-on-error` will be flipped off in Phase 06.
- **Disposition:** No review sub-agent dispatched — no unstarted substep file needs editing (the CI command is a root-level concern; downstream scaffolds already add per-package scripts that the root passes pick up). Committed with 00.7.
