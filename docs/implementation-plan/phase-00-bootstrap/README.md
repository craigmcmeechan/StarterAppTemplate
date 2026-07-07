# Phase 00 — Bootstrap (root tooling + config packages)

**Goal:** Establish the Turborepo + pnpm monorepo skeleton and the shared tooling (TypeScript config, ESLint flat config, Prettier, Vitest, CI, optional git hooks) so that **every later code substep can be typechecked, linted, formatted, and tested**. Nothing here is application code; it is the foundation that makes the quality gates runnable.

**Depends on:** nothing (first phase). Branch `feat/scaffold-monorepo` already created.

**Scope packages:** root + `@starter/tsconfig` + `@starter/eslint-config`.

## Substeps

| Substep                                 | Title                                                   | Status      |
| --------------------------------------- | ------------------------------------------------------- | ----------- |
| [00.1](./01-root-manifest.md)           | Root manifest + pnpm workspace + .npmrc + .nvmrc        | not started |
| [00.2](./02-tsconfig-package.md)        | `@starter/tsconfig` package (bases)                     | not started |
| [00.3](./03-eslint-config-package.md)   | `@starter/eslint-config` package (flat presets)         | not started |
| [00.4](./04-root-eslint-prettier.md)    | Root ESLint flat config + Prettier config               | not started |
| [00.5](./05-turbo-and-root-tsconfig.md) | `turbo.json` pipeline + root `tsconfig.json` references | not started |
| [00.6](./06-vitest-base.md)             | Vitest base config + sanity test + test scripts         | not started |
| [00.7](./07-ci-skeleton.md)             | CI skeleton (GitHub Actions + Turbo remote-cache stub)  | not started |
| [00.8](./08-husky-lint-staged.md)       | Husky + lint-staged (optional)                          | not started |

## Phase test plan (run after 00.8)

- `pnpm install` succeeds with a single `pnpm-lock.yaml`.
- `pnpm -r typecheck` passes (no packages yet beyond config — should be a no-op/pass).
- `pnpm lint` passes on the repo.
- `pnpm format:check` passes.
- `pnpm test` runs the Vitest sanity test and passes.
- `pnpm exec tsc -p packages/tsconfig` (or `pnpm -r build`) does not error for the config packages.
- CI workflow is syntactically valid (`.github/workflows/ci.yml` lints via `actionlint` if available, else YAML parse).

## Notes

- Phase 00 is the **only** phase whose own substeps cannot fully rely on the quality gates (the gates are being built here). 00.2–00.6 install the tools incrementally; from 00.4 onward, lint/format are runnable. The orchestrator verifies each substep against its specific test plan rather than blanket `pnpm lint` until 00.4 lands.
- Node 20 LTS is the documented runtime; the local toolchain is Node 22 (`.nvmrc` pins 20 so CI/envs match the doc). This is a candidate **variation trigger** — if Node 20 features are required, flag it.
