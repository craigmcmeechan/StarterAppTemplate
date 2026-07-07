# Phase 00 — Bootstrap · Substep 00.1 — Root manifest + pnpm workspace

**Status:** not started
**Depends on:** none
**Scope package:** root

## Goal

Create the root `package.json`, `pnpm-workspace.yaml`, `.npmrc`, and `.nvmrc` so the monorepo is recognised by pnpm workspaces and Turborepo scripts can be delegated to later. No workspaces exist yet; this just declares the workspace globs and root scripts that will proxy to `turbo run …`.

## Files

- `package.json` — root manifest: `name`, `private: true`, `engines.node` (>=20), `packageManager` (pnpm@10.30.0), `scripts` (`dev`, `build`, `lint`, `test`, `typecheck`, `format`, `format:check` proxying to `turbo run …`), shared devDependencies to be added in later substeps.
- `pnpm-workspace.yaml` — `packages: ['apps/*', 'packages/*']`.
- `.npmrc` — pnpm hoisting policy (default strict; `auto-install-peers=true`; `node-linker=isolated`).
- `.nvmrc` — `20` (Node 20 LTS, per `docs/tech-stack.md`).

## Sub-agent prompt

```
You are bootstrapping the root of a Turborepo + pnpm monorepo.

Read first:
- docs/repository-structure.md  (top-level layout, root config files table)
- docs/tech-stack.md  (Node 20 LTS, pnpm, Turborepo)

Scope (do ONLY this):
1. Create package.json (private: true, name "starter-app-template", engines.node ">=20",
   packageManager "pnpm@10.30.0"). Add scripts that proxy to turbo (dev/build/lint/test/typecheck/format/format:check).
   Do NOT add dependencies yet — they come in later substeps (turbo, typescript, vitest, etc.).
2. Create pnpm-workspace.yaml with packages: ['apps/*', 'packages/*'].
3. Create .npmrc with: auto-install-peers=true, node-linker=isolated, strict hoisting (no shamefully-hoist).
4. Create .nvmrc with "20".

Conventions:
- No JSDoc needed (config files). Keep JSON/YAML minimal and commented only where non-obvious.

When done, run and report:
- pnpm install  (should succeed; warns about no workspaces is fine)
- node -v  (confirm runtime)

Do NOT commit. Return a bullet diff summary and any deviation.
```

## Test plan

- `pnpm install` succeeds; a `pnpm-lock.yaml` is generated.
- `cat pnpm-workspace.yaml` shows the two globs.
- `node -v` runs (no failure).
- `package.json` is valid JSON (`node -e "require('./package.json')"`).

## Done criteria

- Four files exist with the documented content.
- `pnpm install` succeeds and creates `pnpm-lock.yaml`.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- pnpm resolves a different `packageManager` version than 10.30.0 (log if it changes).
- Node 20 vs 22 mismatch surfaces a real incompatibility.
