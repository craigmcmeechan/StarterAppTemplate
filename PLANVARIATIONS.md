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
