# ADR 0008 — Schema-driven UI: renderer and spec

- **Status:** Locked
- **Date:** 2026-07-07

## Context

The library's end goal is that app screens are **built from JSON specs**, not hand-written TSX. This requires: a per-component contract (already decided as the `ComponentSpec`, ADR 0007), a **page/composition spec** that assembles components into a screen, a **registry** mapping component names to components, and a **renderer** that turns a page spec into React. The spec format must be data (JSON-serialisable) so screens can be stored, versioned, and rendered identically on web and Tauri.

## Decision

Add two packages and two spec formats:

- **`@starter/ui-spec`** — Zod schemas + inferred TS types for:
  - `ComponentSpec` (per-component contract, ADR 0007), and
  - `PageSpec` (a recursive tree of component instances: `component`, `props`, `slots`, optional `on` events, optional `bind`).
- **`@starter/ui-renderer`** — a `registry` (component name → `ComponentSpec`) and a `<SchemaUI spec={pageSpec} registry={...} />` component that resolves each node to a registered component, validates props against the component's schema, places children into named slots, and attaches declarative event handlers.

`@starter/ui-core` and `@starter/ui-ribbon` **self-register** their components with the registry on import; apps import the packages once and render pages with `<SchemaUI>`.

**v1 scope:** static props + slot composition + a small set of declarative event handlers (e.g. navigate, emit). **Roadmap:** declarative data bindings (props resolved from an app context/store) and richer event logic — kept declarative so specs stay JSON-serialisable.

**Versioning:** both specs carry a `version`; the renderer supports old and new versions side by side so stored `PageSpec`s survive component upgrades.

## Consequences

**Positive**

- Screens are data — storable, versioned, A/B-testable, swappable without code changes.
- One renderer serves both web and Tauri (the registry is target-agnostic).
- Props validated against the component's own schema — a page spec cannot set an invalid prop silently.
- `ComponentSpec.props` doubling as the TS prop types (via `z.infer`) keeps the component's accepted props and the page spec's settable props identical.

**Negative**

- Declarative events/bindings are less expressive than arbitrary TSX; v1 intentionally limited, richer behaviour is roadmap.
- Adds two packages and a registry indirection — justified by the schema-driven goal; apps that prefer TSX can still use the components directly (the renderer is opt-in per screen).
- Spec versioning needs discipline to keep old specs working; mitigated by additive, normalising versioning.

## Alternatives considered

- **One combined package (spec + renderer):** rejected — the spec is consumed by Storybook/docs and the renderer for different reasons; separating keeps each focused and lets docs depend only on the spec.
- **Page schema folded into `@starter/types`:** rejected — `@starter/types` is the web↔API DTO contract; UI page specs are a distinct concern and deserve their own package.
- **No renderer (just components):** rejected — the schema-driven UI is an explicit goal; without a renderer the library cannot fulfil it.
- **Functions in page specs (not declarative):** rejected — would make specs non-serialisable, defeating the "screens as data" goal.
