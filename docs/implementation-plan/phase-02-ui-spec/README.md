# Phase 02 — `@starter/ui-spec` (Zod schemas for the schema-driven UI)

**Goal:** Create the `@starter/ui-spec` package — the leaf dependency that owns the Zod schemas and inferred TypeScript types for `ComponentSpec` and `PageSpec`, plus the `defineComponentSpec()` helper and spec versioning helpers. This package has no React and no UI — it is pure schemas and types, consumed later by `ui-core`, `ui-ribbon`, `ui-renderer`, and `storybook`. By the end of this phase a consumer can `import { ComponentSpec, PageSpec, defineComponentSpec } from '@starter/ui-spec'`, validate a spec at definition time, and parse a recursive `PageSpec` tree.

**Depends on:** Phase 00 (Bootstrap). Specifically 00.8 for `@starter/tsconfig`, ESLint flat config, Prettier, and Vitest base, which this package extends.

**Scope package:** `@starter/ui-spec` (`packages/ui-spec`).

## Substeps

| Substep                          | Title                                                                                   | Status      |
| -------------------------------- | --------------------------------------------------------------------------------------- | ----------- |
| [02.1](./01-package-scaffold.md) | Package scaffold (`@starter/ui-spec`, tsup ESM+CJS, vitest, eslint)                     | not started |
| [02.2](./02-component-spec.md)   | `ComponentSpec` Zod schema + inferred types + `defineComponentSpec()` helper            | not started |
| [02.3](./03-page-spec.md)        | `PageSpec` recursive Zod schema + inferred types (`z.lazy`)                             | not started |
| [02.4](./04-versioning.md)       | Spec versioning helpers (`version` field, semver-ish validator, `resolveSpecVersion()`) | not started |
| [02.5](./05-barrel-build.md)     | Barrel `index.ts` + `pnpm --filter @starter/ui-spec build` + typecheck                  | not started |

## Phase test plan (run after 02.5)

- `pnpm install` succeeds and links `@starter/ui-spec` into the workspace.
- `pnpm --filter @starter/ui-spec build` succeeds (tsup emits ESM + CJS + `.d.ts`).
- `pnpm -r typecheck` passes for `@starter/ui-spec`.
- `pnpm vitest run` for `@starter/ui-spec` passes:
  - Valid `ComponentSpec` parses; `defineComponentSpec()` returns a frozen, typed spec.
  - Invalid `ComponentSpec` (bad `level`, missing `name`, `props` not a Zod schema) throws.
  - Valid nested `PageSpec` tree parses (slots with single nodes and slot arrays).
  - `PageSpec` recursion is circular-safe via `z.lazy`.
  - Invalid `PageSpec` (non-string `component`, malformed `slots`) is rejected.
  - Versioning helpers accept `major.minor` strings and reject bad ones; `resolveSpecVersion()` returns the expected version.
- `pnpm lint` passes on `packages/ui-spec`.
- `pnpm format:check` passes on `packages/ui-spec`.

## Notes

- `@starter/ui-spec` is a **leaf-ish** dependency: it depends on no internal `@starter/*` package, only on `zod`. It is consumed by `ui-core`, `ui-ribbon`, `ui-renderer`, and `storybook`.
- Per [docs/schema-driven-ui.md](../../schema-driven-ui.md): `ComponentSpec.props` is itself a Zod schema (so a component's prop types are derived via `z.infer`), and `PageSpec` is a recursive tree whose `slots` map slot names to a `PageNode` or `PageNode[]`. The recursion must use `z.lazy` to avoid TypeScript circular-type issues.
- This phase is documentation-only until the orchestrator dispatches sub-agents; these plan files are the source of truth for the sub-agent prompts.
