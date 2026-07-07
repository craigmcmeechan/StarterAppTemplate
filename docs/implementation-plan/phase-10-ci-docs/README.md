# Phase 10 — CI, docs, release

**Goal:** Harden CI to run the full quality pipeline (`typecheck`, `lint`, `test`, `build`) plus a now-required `build-storybook` task, wire Turbo remote caching for real from repository secrets, add package versioning via Changesets for the `@starter/*` packages, reconcile `docs/` with the implemented reality (package names, folder layout, ADR statuses), and add a minimal root `README.md` that points readers into `docs/`. This is the final phase: it finalises the Phase 00 CI skeleton (remove `continue-on-error`, require Storybook) now that Phases 06–09 exist, and it leaves the template documented, versionable, and CI-green on a clean checkout.

**Depends on:** all prior phases (00–09); specifically finalises the Phase 00 CI skeleton once Phases 06–09 exist. Substep 10.1 depends on 06.5, 08.6, 09.6.

**Scope package:** `root` (CI workflow, Changesets config, root README) and `docs` (reconciliation + runbook).

## Substeps

| Substep                             | Title                                                                               | Status      |
| ----------------------------------- | ----------------------------------------------------------------------------------- | ----------- |
| [10.1](./01-ci-workflow.md)         | Finalise CI workflow (require `build-storybook`, wire remote cache, docs/link lint) | not started |
| [10.2](./02-changesets.md)          | Changesets for `@starter/*` package versioning + release flow                       | not started |
| [10.3](./03-docs-reconciliation.md) | Reconcile `docs/` with implemented reality; add `docs/RUNBOOK.md`                   | not started |
| [10.4](./04-root-readme.md)         | Minimal root `README.md` pointing into `docs/`                                      | not started |

## Phase test plan (run after 10.4)

- CI workflow YAML (`.github/workflows/ci.yml`) validates as YAML and would pass on a clean checkout: pnpm install → `pnpm exec turbo run typecheck lint test build` → `pnpm exec turbo run build-storybook` (required, no `continue-on-error`).
- Turbo remote cache is wired from secrets (`TURBO_TOKEN`, `TURBO_TEAM`) and degrades gracefully when absent.
- `pnpm changeset` / `pnpm changeset version` flow is configured for the `@starter/*` packages; a `changeset` script exists and the `.changeset/` config is valid.
- `docs/` has no dangling references or contradictions with the implemented code; ADR statuses match reality (e.g. ADR 0005 "drop Next.js" reflects the implemented stack; superseded ADRs are marked).
- `docs/RUNBOOK.md` documents how to run dev/build/test/storybook/tauri locally.
- Root `README.md` is minimal (one paragraph + links) and all links resolve to existing files (`docs/README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/implementation-plan/README.md`).
- `pnpm lint` and `pnpm format:check` are green across affected files.
