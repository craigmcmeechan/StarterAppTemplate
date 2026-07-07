# Phase 10 — ci-docs · Substep 10.3 — Docs reconciliation + runbook

**Status:** not started
**Depends on:** 10.2 (or 10.1 if Changesets was skipped)
**Scope package:** `docs`

## Goal

Audit `docs/` against the implemented code and fix drift so the documentation is an accurate mirror of the template as built through Phase 09. Confirm package names, folder layout, and ADR statuses match reality (e.g. ADR 0005 "drop Next.js" reflects the implemented Vite-based stack; superseded ADRs are marked `Superseded` with a pointer to the replacement). Add `docs/RUNBOOK.md` (or similar) describing how to run dev/build/test/storybook/tauri locally — the canonical "how do I actually use this template" reference. Done means a reader can trust `docs/` without cross-checking the source.

## Files

- `docs/` (audit + edits across existing files) — fix package names, folder paths, script names, and any drift introduced during Phases 00–09.
- `docs/decisions/` (ADRs) — mark superseded ADRs; ensure each ADR's `Status:` line matches implemented reality (e.g. ADR 0005 reflects "drop Next.js"; any ADR superseded by a later one is marked `Superseded by ADR-NNNN`).
- `docs/RUNBOOK.md` — new file: how to run dev/build/test/storybook/tauri locally (`pnpm install`, `pnpm dev` per app, `pnpm test`, `pnpm exec turbo run build`, `pnpm --filter desktop tauri dev`, `pnpm --filter storybook dev`, etc.); include prerequisite notes (Node 20, pnpm 10.30, Rust toolchain for desktop).
- `docs/README.md` — add a link to `RUNBOOK.md` from the docs index (if a docs index exists).

## Sub-agent prompt

```
You are reconciling the docs/ tree of a Turborepo + pnpm monorepo with its implemented code, and adding a runbook.

Read first (source of truth):
- docs/README.md  (docs index)
- docs/repository-structure.md  (canonical package list + folder layout)
- docs/architecture.md  (system overview)
- docs/decisions/  (all ADRs — check statuses)
- docs/tech-stack.md  (locked stack)
- AGENTS.md and CLAUDE.md  (conventions, scripts)
- The implemented packages/apps under packages/ and apps/  (read the actual folder names + package.json names)
- docs/implementation-plan/phase-10-ci-docs/03-docs-reconciliation.md  (this substep)

Scope (do ONLY this):
1. Audit docs/ against the implemented code: for every package name, folder path, and script name mentioned in docs/,
   confirm it matches the actual package.json `name` and the actual folder under packages/ or apps/. Fix mismatches.
2. Walk every ADR in docs/decisions/: confirm its `Status:` line reflects reality.
   - Specifically confirm ADR 0005 ("drop Next.js") matches the implemented Vite-based stack.
   - Mark any ADR superseded by a later decision as `Superseded by ADR-NNNN` with a one-line reason.
   - Do not change the *decisions* themselves; only reconcile status/links and fix factual drift.
3. Create docs/RUNBOOK.md: a concise how-to-run guide covering (at minimum):
   - Prerequisites: Node 20, pnpm 10.30, Rust toolchain (for apps/desktop), system deps for Tauri.
   - Install: pnpm install.
   - Dev: per-app dev scripts (apps/web, apps/api, apps/desktop via tauri dev, storybook).
   - Build: pnpm exec turbo run build (and build-storybook, tauri build for desktop).
   - Test: pnpm test / pnpm vitest run; cargo test for desktop Rust.
   - Quality gates: pnpm -r typecheck, pnpm lint, pnpm format:check.
   - Versioning: pnpm changeset / pnpm changeset version (pointer to the flow added in 10.2).
4. Add a link to RUNBOOK.md from docs/README.md (if a docs index exists; if not, skip and note).

Conventions:
- Markdown only; no JSDoc.
- Keep RUNBOOK.md actionable and short — command snippets, not prose.
- Do not rewrite ADRs; only reconcile Status/links and fix factual drift.

When done, run and report results for:
- pnpm format:check  (over docs/ — markdown should be prettier-clean)
- A manual link check: confirm any internal doc links you added or edited resolve to real files.
- pnpm lint  (if lint covers docs/markdown; otherwise note)

Do NOT commit. Return: a bullet diff summary (files changed/created), a list of the specific drift items you fixed (package names, ADR statuses, etc.), and any deviation from the plan with a one-line reason.
```

## Test plan

- `pnpm format:check` passes over `docs/` (markdown is prettier-clean).
- Every internal link added or edited in `docs/` resolves to an existing file (manual check or a link-lint tool if one is available from 10.1).
- ADR `Status:` lines match implemented reality; superseded ADRs are marked with a pointer.
- `docs/RUNBOOK.md` exists and covers install, dev, build, test, storybook, tauri, quality gates, and versioning.
- No factual package-name/folder-path mismatches remain in `docs/` (spot-check the `@starter/*` names and `apps/*` paths against `packages/` and `apps/`).

## Done criteria

- `docs/RUNBOOK.md` exists with the required sections.
- ADR statuses reconciled; ADR 0005 confirmed consistent with the implemented stack; superseded ADRs marked.
- Drift items fixed are listed in the sub-agent's report.
- `pnpm format:check` clean on `docs/`.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- An ADR's decision is ambiguous or contested — do not flip its status unilaterally; leave it and flag for human review.
- A docs index (`docs/README.md`) does not exist or is not the right place to link the runbook — link from the next-best index file and log.
- Link-lint tooling from 10.1 was skipped — fall back to manual link verification and note.
- The implemented stack diverges from what `docs/tech-stack.md` locks (e.g. a tool was swapped mid-implementation) — fix `tech-stack.md` to match reality and log.
