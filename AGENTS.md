# AGENTS.md — Agent operating manual for StarterAppTemplate

This is the **canonical manual** for any AI coding agent (or human) working in this repo. Claude-Code-specific orchestration details live in [`CLAUDE.md`](./CLAUDE.md) and build on the conventions defined here.

## Project summary

StarterAppTemplate is a **reusable starter template** that produces apps which are either **web applications** (Vite + React) or **Tauri V2 desktop applications** (Vite + React frontend + Rust backend + SQLite). Both share a **React UI component library** built on **Atomic Design**, a **theme system** (CSS variables + `ThemeProvider`), a **schema-driven UI renderer** (`@starter/ui-spec` + `@starter/ui-renderer`), and a **single Storybook catalog**. It is a Turborepo + pnpm monorepo.

Full architecture, tech stack, and decisions are in [`docs/`](./docs/README.md). Read these before touching code:

- [`docs/architecture.md`](./docs/architecture.md) — topology, dependency graph, runtime boundaries.
- [`docs/repository-structure.md`](./docs/repository-structure.md) — the concrete folder layout.
- [`docs/tech-stack.md`](./docs/tech-stack.md) — technologies by layer (locked vs recommended default).
- [`docs/ui-library.md`](./docs/ui-library.md), [`docs/schema-driven-ui.md`](./docs/schema-driven-ui.md), [`docs/theming.md`](./docs/theming.md), [`docs/storybook.md`](./docs/storybook.md), [`docs/desktop-tauri.md`](./docs/desktop-tauri.md).
- [`docs/decisions/`](./docs/decisions/) — ADRs (rationale).

## Repository map

```
apps/
  web/        Vite + React web SPA
  desktop/    Tauri V2 desktop (Vite frontend + src-tauri/ Rust + SQLite)
  api/        Node API (Hono/Fastify + Prisma + Postgres) — web backend only
packages/
  theme/            @starter/theme — design tokens (CSS vars) + ThemeProvider
  ui-core/          @starter/ui-core — generic atomic-design components
  ui-ribbon/        @starter/ui-ribbon — Ribbon UI (OnlyOffice-style)
  ui-spec/          @starter/ui-spec — ComponentSpec + PageSpec (Zod)
  ui-renderer/      @starter/ui-renderer — registry + <SchemaUI>
  storybook/        @starter/storybook — single Storybook catalog
  database/         @starter/database — Prisma schema + client (web/api only)
  types/            @starter/types — API DTOs (Zod)
  tsconfig/         @starter/tsconfig — shared tsconfig bases
  eslint-config/    @starter/eslint-config — shared ESLint flat config
docs/             architecture + this implementation plan
```

**Dependency rule:** apps depend on packages; packages never depend on apps. UI packages chain `ui-ribbon → ui-core → theme`, and both `ui-core`/`ui-ribbon → ui-spec`; `ui-renderer → ui-spec`. `@starter/database` is web-only.

## Conventions

### Code style

- **TypeScript** everywhere (strict; avoid `any`). Rust in `apps/desktop/src-tauri`.
- **JSDoc** on all public functions, types/interfaces, and React component props. Example:
  ```ts
  /**
   * Renders a registered component tree from a page spec.
   * @param props.spec - The PageSpec to render.
   * @param props.registry - The component registry to resolve nodes against.
   * @returns The rendered React tree.
   */
  ```
- React components are PascalCase; folders are `kebab-case`; spec exports are `<camelCase>Spec`.
- **Per-component folder pattern** (atoms/molecules/organisms/templates): see [`docs/ui-library.md`](./docs/ui-library.md). One component per folder with `index.ts`, `<Name>.tsx`, `<name>.css`, `types.ts`, `<Name>.test.tsx`, `<Name>.stories.tsx`, `<Name>.spec.ts`.
- Components consume theme tokens via `var(--token)` — never hard-coded values.

### Quality gates (must pass before any commit)

- `pnpm -r typecheck`
- `pnpm vitest run` (relevant package)
- `pnpm lint`
- `pnpm format:check`
- Never commit with failing tests/lint/format.

### Commits

- **Conventional Commits:** `feat(scope): ... [phase-X/N.M]`, `fix(scope): ...`, `docs: ...`, `chore: ...`, `test: ...`. `scope` = package or app name (e.g. `theme`, `ui-core`, `web`, `desktop`).
- End every commit message with `Co-Authored-By: Claude <noreply@anthropic.com>`.
- Commit on the `feat/scaffold-monorepo` feature branch. Do not commit to `main` directly; merge at milestones when asked.

### Branching

- Work on `feat/scaffold-monorepo`. One commit per substep. Merge to `main` at milestone boundaries (end of a phase or a logical group), when the user requests it.

## The substep workflow

Implementation is organised into **phases**, each in `docs/implementation-plan/phase-XX-<name>/`, broken into **substeps** (one file each, `NN-name.md`). Each substep file has: Status, Depends on, Goal, Files, Sub-agent prompt, Test plan, Done criteria, Variation triggers.

**Per substep:** implement → run quality gates → (orchestrator) review diff → commit → update CHANGELOG. If the substep deviated from the plan, log a PLANVARIATION, commit, then run a review sub-agent to update affected unstarted substeps (commit those doc changes) before continuing.

See [`CLAUDE.md`](./CLAUDE.md) for the Claude-Code-specific orchestrator loop and the ≤2-subagent concurrency limit.

## Tracking files

- [`CHANGELOG.md`](./CHANGELOG.md) — every committed substep (Keep a Changelog format).
- [`PLANVARIATIONS.md`](./PLANVARIATIONS.md) — every deviation from the plan (id, date, substep, what changed, why, affected downstream, disposition).
- [`docs/implementation-plan/README.md`](./docs/implementation-plan/README.md) — phase index and substep status.

## What an agent should do

1. Read the relevant `docs/` and the substep file before any code.
2. Implement only the substep's scope; do not scope-creep into other substeps.
3. Run all quality gates; do not commit red.
4. If you must deviate, flag it explicitly so a PLANVARIATION is logged.
5. Write JSDoc; follow the folder pattern; consume tokens, not hard-coded values.
