# ADR 0009 — Single Storybook package

- **Status:** Locked
- **Date:** 2026-07-07

## Context

The template has multiple UI component packages (`@starter/ui-core`, `@starter/ui-ribbon`, and potentially more). Each component ships Storybook stories. We need a catalog that shows all components together, with one set of addons and one theme decorator, and documentation that does not drift from the component contracts.

## Decision

Ship **one Storybook instance** in `@starter/storybook` that aggregates stories from all UI packages via globs. **No UI package contains its own Storybook configuration.**

- Stories live with components (`<Name>.stories.tsx`); `@starter/storybook/.storybook/main.ts` globs `../../ui-core/src/**/*.stories.@(ts|tsx)` etc.
- A global `ThemeProvider` decorator wraps every story; a theme-switcher toolbar addon flips light/dark/custom.
- Addons: essentials, a11y, themes, and a custom docs addon that renders each component's props/slots/events/defaults/theme-keys from its `ComponentSpec` (ADR 0007).
- **Source of truth:** the `ComponentSpec` is the single source of truth; Storybook docs and the docs site derive from it, so they cannot drift.
- Turbo declares `storybook` (long-running) and `build-storybook` (cached) for CI/hosting.

## Consequences

**Positive**

- One catalog, one set of addons/decorators, one place to maintain Storybook config.
- Adding a UI package only requires adding its story glob.
- Component docs always match the component contract because they are derived from the `ComponentSpec`.

**Negative**

- `@starter/storybook` must depend on (or at least reference) every UI package's stories — a build-time coupling, acceptable for a catalog.
- A single Storybook means a larger single build; fine for a template of this scope.
- Storybook Composition (multiple sub-storybooks) was not chosen — it would require each package to host its own Storybook config, contradicting the requirement.

## Alternatives considered

- **Per-package Storybook + composition:** rejected — requires each package to have its own Storybook config, which the user explicitly does not want.
- **Storybook inside each package (no aggregation):** rejected — fragmented catalog, duplicated config.
- **Docs site as the only catalog (no Storybook):** rejected — Storybook gives interactive, isolated component review and a11y checks the docs site can't match.
