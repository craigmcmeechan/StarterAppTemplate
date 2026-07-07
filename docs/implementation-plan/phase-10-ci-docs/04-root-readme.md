# Phase 10 — ci-docs · Substep 10.4 — Minimal root `README.md`

**Status:** not started
**Depends on:** 10.3
**Scope package:** `docs` (root `README.md`)

## Goal

Add a minimal root `README.md` for the repository: one paragraph describing the template (a Turborepo + pnpm monorepo starter with a shared React component library serving both web and Tauri desktop targets), then a short list of links into `docs/`. Per the user's preference, documentation lives in `docs/` — the root README is a signpost, not a second copy of the docs. Done means a first-time visitor lands at the repo root and is one click away from the architecture, the cross-agent manual, the Claude Code operating instructions, and the implementation plan.

## Files

- `README.md` (repo root) — one-paragraph project description + a "Documentation" section linking to `docs/README.md`, `AGENTS.md`, `CLAUDE.md`, and `docs/implementation-plan/README.md`. Optionally a one-line "Quick start" pointing to `docs/RUNBOOK.md`.
- No other files.

## Sub-agent prompt

```
You are writing the minimal root README for a Turborepo + pnpm monorepo starter template.

Read first (source of truth):
- docs/README.md  (docs index — the README points here)
- docs/RUNBOOK.md  (created in 10.3 — quick start links here)
- AGENTS.md  (cross-agent manual)
- CLAUDE.md  (Claude Code operating instructions)
- docs/implementation-plan/README.md  (implementation plan index)
- docs/repository-structure.md  (so the one-paragraph description is accurate)
- docs/implementation-plan/phase-10-ci-docs/04-root-readme.md  (this substep)

Scope (do ONLY this):
1. Create or replace the repo-root README.md with:
   - A one-paragraph project description: a Turborepo + pnpm monorepo starter template with a shared
     React component library that serves both web (Vite) and desktop (Tauri V2) targets, plus a Node/Postgres
     API and SQLite-backed desktop backend. Keep it to ONE paragraph.
   - A "Documentation" section with links (relative paths from repo root) to:
       - docs/README.md  — docs index
       - AGENTS.md       — cross-agent manual (shared conventions)
       - CLAUDE.md       — Claude Code operating instructions
       - docs/implementation-plan/README.md — implementation plan
       - docs/RUNBOOK.md — how to run dev/build/test/storybook/tauri locally
   - A one-line "Quick start" pointing to docs/RUNBOOK.md (e.g. "See docs/RUNBOOK.md to run this template locally.").
2. Do NOT duplicate content from docs/ into the README. The README is a signpost, not a second docs tree.
3. Keep it short — well under one screen.

Conventions:
- Markdown only; no JSDoc.
- All links are relative paths from the repo root and must resolve to files that exist.
- Respect the user's preference: documentation lives in docs/, not in the root README.

When done, run and report results for:
- pnpm format:check  (README.md should be prettier-clean)
- A manual check that every link in README.md resolves to an existing file.

Do NOT commit. Return: a bullet diff summary (file created/changed), the link-resolution check result, and any deviation from the plan with a one-line reason.
```

## Test plan

- `README.md` exists at the repo root.
- It is minimal: one paragraph + a Documentation links section + a one-line quick start (well under one screen).
- Every link resolves to an existing file: `docs/README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/implementation-plan/README.md`, `docs/RUNBOOK.md`.
- `pnpm format:check` passes on `README.md`.

## Done criteria

- Root `README.md` is minimal and points into `docs/` (no duplicated doc content).
- All links resolve.
- `pnpm format:check` clean.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- `docs/RUNBOOK.md` was not created in 10.3 (deviation there) — omit the quick-start link and log.
- The user wants a longer root README — flag as a deviation from the stated "docs in docs/" preference and log; do not silently expand scope.
- A linked file is renamed/moved after this substep — fix the link and log (this is why 10.4 depends on 10.3).
