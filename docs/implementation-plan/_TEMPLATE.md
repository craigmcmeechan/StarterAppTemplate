# Phase X — <phase name> · Substep N.M — <substep name>

**Status:** not started
**Depends on:** <prior substep ids, or "none">
**Scope package:** `@starter/<name>` | `apps/<name>` | `root`

## Goal

<One paragraph: what this substep delivers, why it exists, and what "done" looks like at a high level.>

## Files

- `<path/to/file>` — <one-line purpose>
- `<path/to/file>` — <one-line purpose>

## Sub-agent prompt

<Copy-paste-ready, self-contained prompt for the Agent tool. It must tell the implementer: which docs to read first, the exact scope (from Goal + Files), the conventions (JSDoc, folder pattern, package names), and the test plan to run. The implementer returns a diff summary + test results and does NOT commit.>

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md
- docs/architecture.md
- <the phase-relevant doc, e.g. docs/theming.md>
- docs/implementation-plan/phase-XX/NN-name.md  (this substep)

Scope (do ONLY this):
<Goal + Files, concretely>

Conventions:
- JSDoc on all public functions, types, and React component props.
- Exact package names + folder layout from docs/repository-structure.md.
- Per-component folder pattern from docs/ui-library.md where applicable.
- TypeScript strict; no `any` without justification.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for <package>)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: bullet diff summary (files created/changed), test results, and any deviation from the plan with a one-line reason. If you deviated, say so explicitly.
```

## Test plan

- `pnpm -r typecheck` — passes for affected workspaces.
- `pnpm vitest run` for `<package>` — assert <specific cases, e.g. "registers a component", "validates props", "renders a node">.
- `pnpm lint` — no errors in affected files.
- `pnpm format:check` — affected files formatted.
- <runtime checks if any: build, `tauri dev`, etc.>

## Done criteria

- <bullet: files exist with JSDoc>
- <bullet: tests green, lint/format clean>
- <bullet: behavior confirmed, e.g. "registry resolves Button by name">
- <bullet: no deviation, OR a PLANVARIATIONS entry logged>

## Variation triggers

- <conditions that might force a deviation: tool/version constraint, unexpected dependency, environment prerequisite missing, a better-supported API, etc.>
