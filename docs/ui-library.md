# UI Component Library

StarterAppTemplate's centerpiece is a **React UI component library** shared across every app the template produces (web and Tauri desktop). Components follow **Atomic Design**, each lives in its own self-contained folder, and each component carries a machine-readable **`ComponentSpec`** that is the single source of truth for its documentation and for the schema-driven UI renderer.

This document defines the structure, the contract every component must satisfy, and the relationships between the UI packages. See [schema-driven-ui.md](./schema-driven-ui.md) for how specs become rendered UI, [theming.md](./theming.md) for styling, and [storybook.md](./storybook.md) for the catalog.

## Packages

| Package              | Role                                                                       | Depends on                                               |
| -------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------- |
| `@starter/theme`     | Design tokens (CSS variables), global CSS/reset, `ThemeProvider` + context | —                                                        |
| `@starter/ui-core`   | Generic atomic-design components (atoms, molecules, organisms)             | `@starter/theme`, `@starter/ui-spec`                     |
| `@starter/ui-ribbon` | Ribbon UI (OnlyOffice-style), atomic design                                | `@starter/ui-core`, `@starter/theme`, `@starter/ui-spec` |

`@starter/ui-spec` (the spec schemas) and `@starter/ui-renderer` (the registry + engine) are consumed by these packages and are documented in [schema-driven-ui.md](./schema-driven-ui.md).

Dependency direction: `ui-ribbon` → `ui-core` → `theme`. Apps depend on all three plus the renderer; packages never depend on apps. (`@starter/theme` is UI Package 1, `@starter/ui-core` is UI Package 2, `@starter/ui-ribbon` is UI Package 3 in the original proposal.)

## Atomic Design classification

Components are organised under four levels. The level is recorded in the component's `ComponentSpec` and dictates where it lives on disk.

| Level         | Folder           | What goes here                                                                                                 | Examples                                    |
| ------------- | ---------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| **Atoms**     | `src/atoms/`     | Smallest building blocks; a single responsibility; not composed of other components (only of HTML primitives). | `Button`, `Icon`, `Input`, `Label`, `Badge` |
| **Molecules** | `src/molecules/` | Compositions of 2+ atoms that form a distinct unit.                                                            | `FormField`, `SearchBar`, `MenuItem`        |
| **Organisms** | `src/organisms/` | Sections of UI made of molecules/atoms; often hold state or data.                                              | `DataTable`, `Dialog`, `Toolbar`, `Ribbon`  |
| **Templates** | `src/templates/` | Layouts that place organisms/molecules into structure without concrete content.                                | `PageLayout`, `SplitPane`                   |

Rules:

- A component may only depend on components at its own level or **lower** (an organism may use molecules and atoms; an atom may not use a molecule).
- Pages (concrete content) do **not** live in the library — they live in apps, built either with components directly or via the [schema-driven renderer](./schema-driven-ui.md).
- If a component would need to depend on a higher level, it is the wrong level — promote or split it.

## Per-component folder pattern

Every component lives in its own folder, one folder per component, named in `kebab-case`. The folder contains exactly these files:

```
packages/ui-core/src/atoms/button/
├── index.ts           # barrel — public exports for this component
├── Button.tsx         # implementation
├── button.css         # styles (consume theme tokens, never hard-coded values)
├── types.ts           # TypeScript interface (e.g. ButtonProps)
├── Button.test.tsx    # Vitest + Testing Library tests
├── Button.stories.tsx # Storybook CSF 3 stories
└── Button.spec.ts     # ComponentSpec (typed, Zod-validated) — source of truth
```

### File responsibilities

- **`index.ts` (barrel)** — exports the component, its props type, and its `ComponentSpec`. Apps and the registry import from here. Keep it a pure re-export; no logic.
- **`Button.tsx` (implementation)** — the React component. Imports its own `types.ts`, CSS, and theme tokens. No business logic; presentational + (where appropriate) local UI state.
- **`button.css`** — component styles using CSS variables from `@starter/theme`. No hard-coded colors/sizes. CSS is imported by the component (consumers get styles via the package build).
- **`types.ts`** — the `ButtonProps` interface. Must be derivable from / consistent with the props schema in `Button.spec.ts` (see the contract below).
- **`Button.test.tsx`** — unit + interaction tests (Vitest + Testing Library). Must cover rendering, key props, and a11y assertions (axe, via `@starter/eslint-config`/test utilities). Every component ships with tests.
- **`Button.stories.tsx`** — Storybook stories (CSF 3). Stories demonstrate variants/states. Storybook docs render from the `ComponentSpec` (see [storybook.md](./storybook.md)).
- **`Button.spec.ts`** — the `ComponentSpec`. **Source of truth.** Defines the component's contract for the registry and documentation.

### The `ComponentSpec` contract

Every component **must** export a `ComponentSpec` from `Button.spec.ts` (typed and validated by `@starter/ui-spec`):

```ts
import { defineComponentSpec } from '@starter/ui-spec';
import { buttonPropsSchema } from './types';
import { Button } from './Button';

export const buttonSpec = defineComponentSpec({
  name: 'Button', // stable, unique registry id
  level: 'atom', // atom | molecule | organism | template
  package: '@starter/ui-core',
  category: 'actions', // for catalog grouping
  summary: 'Triggers an action.', // one-line description for docs
  component: Button, // the React component reference
  props: buttonPropsSchema, // Zod schema for props (also yields TS types)
  slots: ['children'], // named slot children the renderer may inject
  events: ['onClick', 'onFocus'], // events this component emits
  defaults: { variant: 'primary', size: 'md' },
  themeKeys: ['color.primary', 'radius.button'], // tokens it consumes (for docs)
  version: 1, // spec version (see schema-driven-ui.md)
});
```

The barrel re-exports it: `export * from './Button.spec';`.

**The `ComponentSpec` is the single source of truth.** Storybook docs and the docs-site component pages derive from it (see [storybook.md](./storybook.md)), and the renderer's registry reads it (see [schema-driven-ui.md](./schema-driven-ui.md)). `types.ts` props must stay consistent with `props` in the spec — generate or assert this in tests to prevent drift.

## Naming conventions

- Component folders: `kebab-case` (`button`, `form-field`, `data-table`).
- Component identifiers + props types: `PascalCase` (`Button`, `ButtonProps`).
- Spec export: `<camelCase>Spec` (`buttonSpec`, `formFieldSpec`).
- File names: component file `PascalCase.tsx`; css `kebab-case.css`; tests `*.test.tsx`; stories `*.stories.tsx`; spec `*.spec.ts` (note: `*.spec.ts` is the **ComponentSpec** contract, not a test).

## How the registry and renderer consume components

`@starter/ui-core` and `@starter/ui-ribbon` self-register their components with `@starter/ui-renderer`'s registry on import. Concretely, each package has a barrel (`src/index.ts`) that imports every component folder and calls `registry.register(spec)` for each. An app imports the package once (e.g. `import '@starter/ui-core'`) to populate the registry, then renders pages with `<SchemaUI spec={pageSpec} />`. See [schema-driven-ui.md](./schema-driven-ui.md) for the full flow.

## Accessibility & testing expectations

- **Semantics first.** Components use correct HTML/ARIA roles; interactive elements are keyboard operable. A11y is reviewed at the component level, not paged in later.
- **Tests per component.** `*.test.tsx` covers: renders, key prop variants, interactions, and an axe pass (no violations). The renderer contract (props schema accepted/rejected) is also asserted.
- **Stories cover states.** `*.stories.tsx` includes default, each variant, disabled, error, and dark-theme states so Storybook + a11y addon catch regressions.

## Scope notes

- The generic library (`@starter/ui-core`) stays framework-agnostic and presentational; it does not know about the apps that use it.
- The Ribbon (`@starter/ui-ribbon`) is an organism-level package that reuses atoms/molecules from `ui-core` and is itself modelled as a data-driven component (its tabs/groups/controls are described by a spec, aligning with the schema-driven UI goal). It clones the **UX pattern** of OnlyOffice, not its code (AGPL).
- New packages beyond these three follow the same rules: atomic levels, per-component folders, `ComponentSpec` contract, self-registration.
