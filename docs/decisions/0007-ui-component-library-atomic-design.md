# ADR 0007 — UI component library: Atomic Design

- **Status:** Locked
- **Date:** 2026-07-07

## Context

The template's centerpiece is a React UI component library shared across web and Tauri apps. We need a consistent way to classify and organise components so the library is navigable, dependencies stay sane, and the components can drive a schema-driven UI (ADR 0008). Each component also needs a documented, machine-readable contract so the renderer and the docs share one source of truth.

## Decision

Organise the UI library with **Atomic Design**, give each component its **own folder** with a fixed set of files, and make every component export a typed, Zod-validated **`ComponentSpec`**.

- **Atomic levels:** `atoms/`, `molecules/`, `organisms/`, `templates/`. A component may only depend on components at its level or lower. Pages do not live in the library (they live in apps).
- **Per-component folder** (`kebab-case`): `index.ts` (barrel), `<Name>.tsx` (implementation), `<name>.css` (styles), `types.ts` (props interface), `<Name>.test.tsx` (tests), `<Name>.stories.tsx` (stories), `<Name>.spec.ts` (the `ComponentSpec`). One component per folder; no co-located siblings.
- **`ComponentSpec` contract** (validated by `@starter/ui-spec`): `name`, `level`, `package`, `category`, `summary`, `component`, `props` (Zod schema), `slots`, `events`, `defaults`, `themeKeys`, `version`.
- **Source of truth:** the `ComponentSpec` is the single source of truth for a component's contract. Storybook docs and the docs site derive from it; the renderer's registry reads it.

## Consequences

**Positive**

- Clear, predictable structure: a contributor can find any component and know exactly which files exist.
- Dependency rule (lower-only) keeps components reusable and prevents tangled hierarchies.
- The `ComponentSpec` + props Zod schema gives a single contract that the registry, the renderer, Storybook docs, and the docs site all consume — no drift.
- Atomic levels map cleanly onto the schema-driven UI's `PageSpec` composition.

**Negative**

- More files per component than a single-file approach; offset by consistency and toolability.
- Discipline required to keep `types.ts` props and the spec's `props` schema in sync — mitigated by deriving the TS type from the schema (`z.infer`) or asserting consistency in tests.
- Atomic boundaries are sometimes judgment calls; the rules (lower-only dependency) resolve the ambiguous cases.

## Alternatives considered

- **Flat component directory (no atomic levels):** rejected — harder to navigate at scale and no enforced dependency direction.
- **Single-file components (no per-component folder):** rejected — co-locating css/types/tests/stories/spec in one file is unwieldy and loses the barrel contract.
- **No `ComponentSpec` (docs hand-written):** rejected — guarantees drift between docs, Storybook, and the renderer; the spec is what makes the schema-driven UI possible (ADR 0008).
