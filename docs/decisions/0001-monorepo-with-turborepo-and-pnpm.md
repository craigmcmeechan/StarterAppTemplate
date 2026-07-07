# ADR 0001 — Monorepo with Turborepo and pnpm

- **Status:** Locked
- **Date:** 2026-07-07

## Context

StarterAppTemplate is intended as a reusable starting point for full-stack web apps that share code between a frontend and a backend. We need to decide how multiple projects (a web app, an API service) and their shared libraries (UI, database, types, config) live and are managed.

Two broad options:

1. **Polyrepo** — a separate repository per app and per shared library, published to a registry and versioned independently.
2. **Monorepo** — one repository containing all apps and packages, managed together with a workspace-aware toolchain.

Given the goal of a _starter template_ with shared UI, shared types, and shared config consumed by both a frontend and a backend, a monorepo keeps related code together, makes refactoring across boundaries a single commit, and avoids publishing internal packages just to share them.

If a monorepo, the toolchain choices that matter are the package manager and the task runner.

## Decision

Adopt a **monorepo managed by Turborepo, using pnpm as the package manager**.

- Workspaces live under `apps/*` (deployable) and `packages/*` (consumed libraries).
- `pnpm-workspace.yaml` declares the workspace globs; a single `pnpm-lock.yaml` lives at the root.
- `turbo.json` defines the task pipeline (`build`, `dev`, `lint`, `test`, `typecheck`) with inter-task dependencies (e.g. `build` depends on `^build`).
- Local workspaces are referenced via `workspace:*` ranges.

## Consequences

**Positive**

- Shared code (UI, types, config) is consumed directly without publishing.
- pnpm's symlinked `node_modules` **enforces dependency boundaries**: a workspace can only import what it declares, so accidental cross-workspace imports fail at build time rather than silently working.
- pnpm is disk-efficient (global content-addressable store) and fast.
- Turborepo caches task outputs by content hash; re-running unchanged tasks is near-instant, and a remote cache accelerates CI.
- Refactors that span the frontend, backend, and shared packages are atomic (one PR).

**Negative**

- One lockfile for everything means an upgrade in one package can affect others; discipline is needed for shared deps.
- Tooling familiarity: contributors must understand pnpm workspaces and Turbo's pipeline model.
- The repository is larger and the initial setup is more involved than a single-app project — acceptable for a template, but a learning curve for newcomers.

## Alternatives considered

- **Polyrepo:** rejected — the friction of publishing internal packages and coordinating cross-repo changes is the opposite of what a starter template should impose.
- **npm/yarn workspaces instead of pnpm:** rejected — pnpm's strict, symlink-based dependency isolation is a meaningful correctness benefit for a shared-code monorepo, and it is faster and more disk-efficient.
- **Nx instead of Turborepo:** viable; Turbo was chosen for its simpler, lower-ceremony configuration, which suits a starter template. Nx remains an option if richer codegen/planning tooling is later needed.
