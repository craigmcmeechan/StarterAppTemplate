# CLAUDE.md — Claude Code operating instructions for this repo

This file tells Claude Code how to work in **StarterAppTemplate**. It is the Claude-Code-specific companion to [`AGENTS.md`](./AGENTS.md), which is the canonical cross-agent manual. Shared conventions (JSDoc, commits, prettier/eslint, testing, branching, the substep workflow) live in AGENTS.md and are not duplicated here except where Claude Code needs specific guidance.

## The orchestrator model

This repository is built using a **sub-agent-driven orchestration** loop. When implementing code from the implementation plan:

- **This Claude Code session is the orchestrator.** It does _not_ write implementation code itself. It reads the substep plan, composes a self-contained prompt, dispatches a sub-agent, reviews the result, and commits.
- **Sub-agents do the implementation.** Each is launched via the `Agent` tool (`subagent_type: "general-purpose"`), given a self-contained prompt (see "Dispatch template" below), and expected to implement + run tests + lint + format, then report. **Sub-agents do not commit.**

### Hard concurrency limit: ≤2 sub-agents at once

The user's inference provider supports a **maximum of 3 concurrent sessions**: this orchestrator + **2 sub-agents**. Therefore:

- **Never launch more than 2 sub-agents in a single message.**
- Default to **one sub-agent per substep**, sequential, because substeps commit in order and each depends on the previous.
- Use **two parallel sub-agents only** for clearly independent substeps within the same phase (e.g. two unrelated `ui-core` atoms that don't depend on each other). Then wait for both, review both, commit in order.

## The per-substep loop

For each substep `docs/implementation-plan/phase-XX/NN-name.md`:

1. **Read** the substep file. Its `## Sub-agent prompt` section is the copy-paste-ready prompt body.
2. **Dispatch** one general-purpose sub-agent with that prompt (optionally a second for an independent sibling substep).
3. **Sub-agent** implements, then runs (in the relevant workspace):
   - `pnpm -r typecheck`
   - `pnpm vitest run` (the package's tests)
   - `pnpm lint`
   - `pnpm format:check`
     It returns a **diff summary + test results**. It must not commit.
4. **Orchestrator reviews:** `git diff`, then re-runs the substep's `## Test plan` to confirm green.
5. **If green and no deviation:** commit on `feat/scaffold-monorepo` (Conventional Commits, include `[phase-X/N.M]`), then append a `CHANGELOG.md` entry. Update the substep file's `**Status:**` to `done`.
6. **If the substep deviated from the plan:** append a `PLANVARIATIONS.md` entry, commit the substep, set its status to `varied`, **then** launch a **review sub-agent** (see below) to update affected _unstarted_ substep files; commit the doc changes first; then continue to the next substep.
7. **Never commit red.** If tests fail, the implementer iterates until green before the orchestrator commits.

### The review sub-agent (variation handling)

Launched **only** when a substep logged a `PLANVARIATIONS.md` entry. Its prompt: read the variation entry, identify which _unstarted_ substeps are affected, update those substep files (Goal/Files/Test plan/Done criteria) to reflect the new reality, and report what it changed. The orchestrator then commits the doc changes before resuming the next code substep.

## Dispatch template (for the orchestrator)

```
Sub-agent type: general-purpose
Prompt:
You are implementing one substep of a Turborepo+pnpm monorepo.

Read these docs first (they are the source of truth):
- docs/repository-structure.md
- docs/architecture.md
- <the phase-relevant doc, e.g. docs/theming.md>
- docs/implementation-plan/phase-XX/NN-name.md  (this substep)

Scope (do ONLY this, no more):
<copy the substep's Goal + Files sections>

Conventions:
- JSDoc on all public functions, types, and React component props.
- Use the exact package names and folder layout from docs/repository-structure.md.
- Per-component folder pattern from docs/ui-library.md where applicable.
- TypeScript strict; no `any` without justification.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for <package>)
- pnpm lint
- pnpm format:check
Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation from the plan (with a one-line reason). If you deviated, say so explicitly so the orchestrator can log a PLANVARIATION.
```

## Tool specifics (Claude Code)

- Use the `Agent` tool to dispatch sub-agents; `subagent_type: "general-purpose"` for implementation, and for the variation review.
- Use `Bash` for `pnpm`/`git`/`turbo`/`cargo` commands. Confirm green before committing.
- Commits: `git add` the relevant paths only (not `git add -A` blindly), then `git commit -m "..."`. End every commit message with `Co-Authored-By: Claude <noreply@anthropic.com>`.
- Do not push unless asked. Do not merge to `main` unless asked (merge at milestones).

## Where things are

- Architecture & decisions: `docs/` (see [`docs/README.md`](./docs/README.md)).
- Implementation plan: [`docs/implementation-plan/`](./docs/implementation-plan/README.md) — phased, one folder per phase, one file per substep.
- Change log: [`CHANGELOG.md`](./CHANGELOG.md). Plan deviations: [`PLANVARIATIONS.md`](./PLANVARIATIONS.md).
- Shared conventions: [`AGENTS.md`](./AGENTS.md).

## Scope guard

If asked to implement code, follow the loop above. If asked to plan or document, you may author docs directly. The first pass that created this framework committed **documentation only** — no application code — and stopped for user review before any code substep.
