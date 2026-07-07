# Implementation Plan

This is the phased, substep-by-substep build plan for StarterAppTemplate. It is executed by the orchestrator loop defined in [`../../CLAUDE.md`](../../CLAUDE.md) and [`../../AGENTS.md`](../../AGENTS.md): one sub-agent per substep (≤2 concurrent), quality gates green before commit, one Conventional Commit per substep, a `CHANGELOG.md` entry per substep, and a `PLANVARIATIONS.md` entry + review sub-agent whenever a substep deviates.

> **Status:** This framework + plan have been committed; **no application code has been written yet**. Execution of Phase 00 begins after user review.

## How it's organised

```
docs/implementation-plan/
├── README.md            (this file)
├── _TEMPLATE.md         (the substep file structure — copy for every new substep)
├── phase-00-bootstrap/  (root tooling + config packages)
├── phase-01-theme/      (@starter/theme)
├── phase-02-ui-spec/    (@starter/ui-spec)
├── phase-03-ui-renderer/@starter/ui-renderer)
├── phase-04-ui-core/    (@starter/ui-core — generic atomic library)
├── phase-05-ui-ribbon/  (@starter/ui-ribbon — OnlyOffice-style ribbon)
├── phase-06-storybook/  (@starter/storybook — single catalog)
├── phase-07-web/        (apps/web — Vite + React SPA)
├── phase-08-api/        (apps/api — Node API + Prisma + Postgres)
├── phase-09-desktop/   (apps/desktop — Tauri V2)
└── phase-10-ci-docs/    (CI, docs reconciliation, release)
```

Each phase folder has a `README.md` (phase goal, substep list, phase-level test plan) and one file per substep, named `NN-name.md`.

## Substep status legend

Every substep file carries a `**Status:**` line:

| Status        | Meaning                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------- |
| `not started` | Not yet dispatched.                                                                               |
| `in progress` | Sub-agent dispatched / implementer working.                                                       |
| `done`        | Implemented, tested, committed; no deviation.                                                     |
| `varied`      | Implemented and committed, but deviated from the plan — see the linked `PLANVARIATIONS.md` entry. |

## Phase index

| Phase                                                  | Goal                                                                               | Substeps | Status      |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------- | -------- | ----------- |
| [00 — Bootstrap](./phase-00-bootstrap/README.md)       | Root tooling + config packages (enables lint/format/test for all later phases)     | 8        | not started |
| [01 — Theme](./phase-01-theme/README.md)               | `@starter/theme` — design tokens + `ThemeProvider`                                 | 6        | not started |
| [02 — ui-spec](./phase-02-ui-spec/README.md)           | `@starter/ui-spec` — `ComponentSpec` + `PageSpec` (Zod)                            | 5        | not started |
| [03 — ui-renderer](./phase-03-ui-renderer/README.md)   | `@starter/ui-renderer` — registry + `<SchemaUI>`                                   | 6        | not started |
| [04 — ui-core](./phase-04-ui-core/README.md)           | `@starter/ui-core` — generic atomic-design components (representative starter set) | 14       | not started |
| [05 — ui-ribbon](./phase-05-ui-ribbon/README.md)       | `@starter/ui-ribbon` — OnlyOffice-style data-driven ribbon                         | 6        | not started |
| [06 — storybook](./phase-06-storybook/README.md)       | `@starter/storybook` — single aggregated catalog                                   | 5        | not started |
| [07 — web](./phase-07-web/README.md)                   | `apps/web` — Vite + React SPA, schema-driven page wiring                           | 6        | not started |
| [08 — api](./phase-08-api/README.md)                   | `apps/api` — Node API + Prisma + Postgres                                          | 6        | not started |
| [09 — desktop](./phase-09-desktop/README.md)           | `apps/desktop` — Tauri V2 (Vite + React + Rust + SQLite)                           | 6        | not started |
| [10 — CI, docs, release](./phase-10-ci-docs/README.md) | CI pipeline, docs reconciliation, release tooling                                  | 4        | not started |

## Execution order & dependencies

Phases run in order 00 → 10. Within a phase, substeps run in numeric order (each may depend on earlier substeps in the same phase). Cross-phase dependencies follow the documented package graph ([`../architecture.md`](../architecture.md)): `theme` before `ui-core`; `ui-spec` before `ui-renderer` and before `ui-core`/`ui-ribbon` specs; `ui-core` before `ui-ribbon`; UI packages before `storybook` and before the apps.

## How to execute a substep (orchestrator)

1. Open `phase-XX/NN-name.md`; read Goal, Files, Test plan, Done criteria.
2. Copy its `## Sub-agent prompt` body into a new `Agent` dispatch (`subagent_type: general-purpose`). Dispatch ≤1 (or ≤2 for an independent sibling) at a time.
3. The sub-agent implements + runs the quality gates and reports a diff summary + test results (it does **not** commit).
4. Re-run the substep's Test plan yourself; confirm green.
5. Commit on `feat/scaffold-monorepo`: `feat(scope): ... [phase-X/N.M]`, append a `CHANGELOG.md` entry, set the substep `Status:` to `done`.
6. If the substep deviated: append a `PLANVARIATIONS.md` entry, set status to `varied`, commit the code, then launch a **review sub-agent** to update affected unstarted substep files; commit the doc changes; then continue.

Never commit red. See [`../../CLAUDE.md`](../../CLAUDE.md) for the full loop.
