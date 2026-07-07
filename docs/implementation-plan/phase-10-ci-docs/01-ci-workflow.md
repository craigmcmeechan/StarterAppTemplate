# Phase 10 — ci-docs · Substep 10.1 — Finalise CI workflow

**Status:** not started
**Depends on:** 06.5, 08.6, 09.6
**Scope package:** `root` (`.github/workflows/`)

## Goal

Finalise the GitHub Actions CI workflow that the Phase 00 skeleton (`phase-00-bootstrap/07-ci-skeleton.md`) stubbed out. Now that Phases 06–09 exist, the `build-storybook` task is real and must be **required** — remove the placeholder `continue-on-error: true` from the Storybook step. Wire Turbo remote caching for real from repository secrets (`TURBO_TOKEN`, `TURBO_TEAM`), gracefully no-oping when the secrets are absent. Add a lightweight `docs:check`/link-lint step if feasible (e.g. validate that `docs/` Markdown links resolve). Done means `.github/workflows/ci.yml` runs the full quality pipeline + Storybook build on a clean checkout and is the single source of truth for CI.

## Files

- `.github/workflows/ci.yml` — finalised workflow: triggers on push/PR to `main` and `feat/**`; checkout → setup-node 20 → setup-pnpm 10.30 → `pnpm install --frozen-lockfile` → configure Turbo remote cache env from secrets → `pnpm exec turbo run typecheck lint test build` → `pnpm exec turbo run build-storybook` (**required**, no `continue-on-error`) → optional `docs:check`/link-lint step.
- `turbo.json` — ensure `globalEnv` includes `TURBO_TOKEN` / `TURBO_TEAM` (and any `build-storybook` env) so the cache keys are correct.
- `package.json` — add a `docs:check` script (e.g. `pnpm exec markdown-link-check` or a tiny lint over `docs/`) if a link-lint step is added; otherwise no change.

## Sub-agent prompt

```
You are finalising the CI workflow for a Turborepo + pnpm monorepo on GitHub Actions.

Read first (source of truth):
- docs/implementation-plan/phase-00-bootstrap/07-ci-skeleton.md  (the Phase 00 skeleton this finalises)
- docs/architecture.md  (CI via Turbo: typecheck lint test build + build-storybook; remote caching)
- docs/repository-structure.md  (.github/workflows, root layout)
- AGENTS.md and CLAUDE.md  (quality gates CI must enforce: typecheck, lint, test, format:check, Conventional Commits)
- docs/implementation-plan/phase-10-ci-docs/01-ci-workflow.md  (this substep)

Scope (do ONLY this):
1. Edit .github/workflows/ci.yml (created in Phase 00's 07-ci-skeleton):
   - Keep triggers: push/pull_request to main and feat/**.
   - Steps: actions/checkout@v4, actions/setup-node@v4 (node 20),
     pnpm/action-setup@v4 (version 10.30.0), pnpm install --frozen-lockfile.
   - Configure Turbo remote cache env from secrets: TURBO_TOKEN=${{ secrets.TURBO_TOKEN }},
     TURBO_TEAM=${{ secrets.TURBO_TEAM }}. The pipeline must still run (gracefully, local cache only)
     when the secrets are absent — do NOT make the whole job depend on them being present.
   - Run: pnpm exec turbo run typecheck lint test build
   - Run: pnpm exec turbo run build-storybook  — REQUIRED: remove the `continue-on-error: true`
     that Phase 00 added as a placeholder. This task now exists (Phase 06) and must gate CI.
   - Optionally add a docs:check step (e.g. pnpm docs:check running markdown-link-check or a tiny
     script over docs/). If a link-lint tool is not already a dependency, prefer a zero-install
     approach or skip with a note rather than adding a heavy dep.
2. Ensure turbo.json globalEnv references TURBO_TOKEN/TURBO_TEAM (and any build-storybook env).
3. If you add a docs:check script, add it to package.json.

Conventions:
- YAML only in ci.yml; no JSDoc. Keep steps readable and ordered.
- JSDoc applies only if you touch any TS (you should not here).
- Do not introduce new runtime deps for link-lint unless trivial; prefer skipping with a note.

When done, run and report results for:
- YAML validation: parse .github/workflows/ci.yml (node -e with js-yaml, or actionlint if available).
- pnpm exec turbo run typecheck lint test build  (locally — confirm the pipeline runs end-to-end without config errors).
- pnpm exec turbo run build-storybook  (locally — confirm the task exists and succeeds; this is the whole point of removing continue-on-error).
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files changed), test results, and any deviation from the plan with a one-line reason. If you deviated (e.g. skipped docs:check because no link-lint tool was available), say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Test plan

- `.github/workflows/ci.yml` parses as valid YAML (`pnpm exec js-yaml` or `python -c "import yaml; yaml.safe_load(open('.github/workflows/ci.yml'))"`); `actionlint` if available reports no errors.
- `pnpm exec turbo run typecheck lint test build` runs locally end-to-end without configuration errors.
- `pnpm exec turbo run build-storybook` runs locally and **succeeds** (Phase 06 landed the task).
- The Storybook step in `ci.yml` has **no** `continue-on-error` (grep the file to confirm).
- Turbo remote-cache env is read from `secrets.TURBO_TOKEN` / `secrets.TURBO_TEAM`; the job does not hard-fail when they are unset.
- `pnpm lint` and `pnpm format:check` clean on touched files.

## Done criteria

- `.github/workflows/ci.yml` finalised: `build-storybook` required (no `continue-on-error`), remote cache wired from secrets, full pipeline runs on a clean checkout.
- `turbo.json` `globalEnv` references the cache tokens.
- Local Turbo pipeline (including `build-storybook`) is green.
- `pnpm lint` and `pnpm format:check` clean.
- No deviation, OR a PLANVARIATIONS entry logged (e.g. `docs:check` skipped for lack of a link-lint tool).

## Variation triggers

- `build-storybook` task still missing or failing (Phase 06 regression) — keep `continue-on-error` temporarily and log; do not silently drop the gate.
- `actionlint` not installable in this environment — fall back to YAML-parse validation and note.
- No suitable zero-install link-lint tool — skip `docs:check` step and log; substep 10.3 still reconciles docs manually.
- `pnpm/action-setup` or `actions/setup-node` major version bumped — adjust and log.
