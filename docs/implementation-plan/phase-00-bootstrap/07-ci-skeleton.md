# Phase 00 — Bootstrap · Substep 00.7 — CI skeleton (GitHub Actions + Turbo cache)

**Status:** not started
**Depends on:** 00.5
**Scope package:** root (`.github/workflows/`)

## Goal

Add a GitHub Actions CI workflow that installs with pnpm, runs the Turbo pipeline (`typecheck`, `lint`, `test`, `build`) and `build-storybook`, and wires Turbo remote caching via a stub (env var `TURBO_REMOTE_CACHE_*` placeholders). This is a skeleton; later phases ensure all tasks exist.

## Files

- `.github/workflows/ci.yml` — triggers on push/PR to `main` and `feat/*`; steps: checkout, setup-node (20), setup-pnpm (10.30), `pnpm install --frozen-lockfile`, configure Turbo remote cache (env placeholders, enabled only when secrets present), `pnpm exec turbo run typecheck lint test build`, `pnpm exec turbo run build-storybook` (allow failure if no storybook yet via `continue-on-error` until Phase 06).
- `turbo.json` — add `globalEnv` keys for the remote-cache tokens (if not present).
- `package.json` — no change beyond existing scripts.

## Sub-agent prompt

```
You are adding the CI skeleton for a Turborepo + pnpm monorepo on GitHub Actions.

Read first:
- docs/architecture.md  (Turborepo remote cache; CI in tech-stack)
- docs/repository-structure.md  (.github/workflows)

Scope (do ONLY this):
1. Create .github/workflows/ci.yml:
   - on: push/pull_request to main and feat/**
   - jobs.ci: runs-on ubuntu-latest; steps: actions/checkout@v4, actions/setup-node@v4 (node 20),
     pnpm/action-setup@v4 (version 10.30.0), pnpm install --frozen-lockfile,
     env TURBO_TOKEN=${{ secrets.TURBO_TOKEN }} TURBO_TEAM=${{ secrets.TURBO_TEAM }},
     pnpm exec turbo run typecheck lint test build,
     pnpm exec turbo run build-storybook (continue-on-error: true until Phase 06 exists).
2. Ensure turbo.json has globalEnv referencing TURBO_TOKEN/TURBO_TEAM if needed.

Conventions:
- YAML only; no JSDoc. Keep steps readable.

When done, run and report:
- pnpm exec turbo run typecheck lint test build  (locally, confirm it doesn't error on config)
- (Do not run the workflow; just validate YAML parses: use a YAML linter or node -e to parse.)

Do NOT commit. Return a bullet diff summary and any deviation.
```

## Test plan

- `ci.yml` parses as valid YAML (`pnpm exec js-yaml` or `python -c "import yaml,sys; yaml.safe_load(open('.github/workflows/ci.yml'))"`).
- `pnpm exec turbo run typecheck lint test build` runs locally without configuration errors (may have no work yet).
- Workflow references pnpm 10.30.0 and Node 20.

## Done criteria

- `.github/workflows/ci.yml` exists and parses.
- Local Turbo pipeline invocation doesn't error on config.
- No deviation, or a PLANVARIATIONS entry logged.

## Variation triggers

- `pnpm/action-setup` version/inputs change — adjust and log.
- `build-storybook` task doesn't exist yet — keep `continue-on-error: true` (planned) and note.
