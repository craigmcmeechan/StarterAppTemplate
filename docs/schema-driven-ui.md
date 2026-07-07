# Schema-Driven UI

The end goal of the UI component library is that **app screens are built from JSON specs rather than hand-written TSX**. A screen is described by a `PageSpec` — a tree of component instances. The renderer resolves each node to a registered component using that component's `ComponentSpec`, validates props, and renders. This lets UI be defined as data: stored, versioned, themed, and swapped without editing component code.

This document defines the two spec formats, the registry, the renderer, data binding & events, versioning, and a worked example. See [ui-library.md](./ui-library.md) for the `ComponentSpec` contract each component must export.

## Two specs, not one

| Spec                | Lives in                                     | Describes                                                                                      | Consumed by                          |
| ------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------ |
| **`ComponentSpec`** | co-located with each component (`*.spec.ts`) | The contract of one component: props schema, slots, events, defaults, theme keys, registry id. | Registry, Storybook docs, docs site. |
| **`PageSpec`**      | defined per app screen (JSON / TS object)    | A tree of component instances that compose into a screen.                                      | The `<SchemaUI>` renderer.           |

`@starter/ui-spec` owns the Zod schemas and inferred types for **both**.

## `ComponentSpec` (per-component)

Defined in [ui-library.md](./ui-library.md). Summary of the shape (Zod-validated by `@starter/ui-spec`):

```ts
ComponentSpec = {
  name: string,            // unique registry id, e.g. "Button"
  level: 'atom' | 'molecule' | 'organism' | 'template',
  package: string,         // e.g. "@starter/ui-core"
  category: string,        // catalog grouping, e.g. "actions"
  summary: string,        // one-line description (docs)
  component: React.ComponentType,
  props: ZodSchema,       // schema for the component's props
  slots: string[],        // named slot children
  events: string[],       // emitted events
  defaults: Record<string, unknown>,
  themeKeys: string[],    // design tokens consumed (docs)
  version: number,        // spec format version
}
```

The registry indexes specs by `name`. The `props` schema doubles as the source for the component's TS prop types (via `z.infer`), so the props a component accepts and the props a `PageSpec` may set are guaranteed to match.

## `PageSpec` (per-screen)

A `PageSpec` is a recursive tree of component nodes. Each node names a registered component, sets its props, and may populate its slots with child nodes.

```ts
// Zod schema lives in @starter/ui-spec
PageNode = {
  component: string,              // registry id, e.g. "PageLayout"
  props?: Record<string, unknown>,// validated against that component's props schema
  slots?: {
    [slotName: string]: PageNode | PageNode[]   // children placed into named slots
  },
  // v1: static props + slot composition + simple event handlers (see below)
  on?: { [eventName: string]: EventHandler },    // optional, v1 minimal
  bind?: Binding[],                             // optional, v1 roadmap (see Data binding)
}

PageSpec = PageNode   // the root node is the page
```

## The registry

`@starter/ui-renderer` exposes a `registry`. `@starter/ui-core` and `@starter/ui-ribbon` self-register their components when imported:

```ts
// packages/ui-core/src/index.ts
import { registry } from '@starter/ui-renderer';
import { buttonSpec } from './atoms/button';
import { formFieldSpec } from './molecules/form-field';
// ... import every component folder
registry.register(buttonSpec);
registry.register(formFieldSpec);
// ...
export { registry };
```

Apps import the packages once to populate the registry:

```ts
// apps/web/src/main.tsx
import '@starter/ui-core';
import '@starter/ui-ribbon';
```

`registry.register(spec)` validates the spec against `@starter/ui-spec` and indexes it by `name`. Duplicate names fail loudly in dev.

## The renderer: `<SchemaUI>`

The renderer turns a `PageSpec` into React:

```tsx
import { SchemaUI } from '@starter/ui-renderer';

export function MyPage() {
  return <SchemaUI spec={pageSpec} registry={registry} />;
}
```

Rendering algorithm (per node):

1. Look up `node.component` in the registry → get the `ComponentSpec`.
2. Validate `node.props` against the spec's `props` schema (Zod). In dev, invalid props throw with a clear message; in production, defaults are applied and invalid props are dropped.
3. Resolve `node.slots`: for each named slot, recursively render the child node(s) and pass them to the component under that slot prop.
4. Attach event handlers from `node.on` (see Events).
5. Render `<spec.component {...validatedProps} {...slotChildren} {...handlers} />`.

The renderer itself is a thin package (`@starter/ui-renderer`) depending only on `@starter/ui-spec`. Apps supply the registry (populated by importing the UI packages), so the renderer stays decoupled from any specific component set.

## Data binding & events (v1 + roadmap)

**v1 (minimal, in scope):**

- **Static props.** All props are literal values in the `PageSpec`.
- **Slot composition.** Children are other nodes; the renderer composes them into named slots.
- **Simple event handlers.** `node.on` maps event names to a small set of declarative handlers — e.g. `{ onClick: { type: 'navigate', to: '/x' } }` or `{ onClick: { type: 'emit', event: 'save' } }`. The renderer resolves these against an app-supplied handler map (navigation, app event bus, etc.). This keeps `PageSpec` declarative and serialisable — no functions in the JSON.

**Roadmap (documented, not v1):**

- **Data binding (`node.bind`).** Declarative bindings that resolve props from a data source — e.g. `{ bind: [{ prop: 'value', source: 'user.name' }] }` against an app-provided context/store. v1 expects the app to resolve bindings into static props before rendering; a future `bindings` extension resolves them inside the renderer.
- **Rich event logic.** Sequences, conditions, form submissions. Kept declarative (a small DSL), never raw functions, so specs stay JSON-serialisable.

Keeping handlers/bindings declarative is deliberate: a `PageSpec` is data, so it can be stored server-side, versioned, A/B tested, and rendered identically in the web and Tauri apps.

## Spec versioning

Both specs carry a `version`. When a component's props evolve, it bumps its spec version and the renderer supports old and new versions side-by-side (older `PageSpec`s keep working). Breaking changes are additive: a v2 spec extends v1; the renderer normalises older specs forward. This is the contract that lets stored `PageSpec`s survive component upgrades.

## Worked example

A login screen as a `PageSpec`:

```json
{
  "component": "PageLayout",
  "slots": {
    "content": {
      "component": "Card",
      "props": { "maxWidth": "sm" },
      "slots": {
        "body": {
          "component": "Form",
          "props": { "action": "/api/login", "method": "post" },
          "slots": {
            "fields": [
              {
                "component": "FormField",
                "props": { "label": "Email", "name": "email", "type": "email" }
              },
              {
                "component": "FormField",
                "props": { "label": "Password", "name": "password", "type": "password" }
              }
            ],
            "actions": [
              {
                "component": "Button",
                "props": { "variant": "primary", "type": "submit" },
                "slots": {
                  "children": {
                    "component": "Text",
                    "props": { "value": "Sign in" }
                  }
                }
              }
            ]
          }
        }
      }
    }
  }
}
```

Rendered (conceptually):

```
<PageLayout>
  <Card maxWidth="sm">
    <Form action="/api/login" method="post">
      <FormField label="Email" name="email" type="email" />
      <FormField label="Password" name="password" type="password" />
      <Button variant="primary" type="submit"><Text value="Sign in" /></Button>
    </Form>
  </Card>
</PageLayout>
```

Every node's `component` (`PageLayout`, `Card`, `Form`, `FormField`, `Button`, `Text`) must be registered; each `props` object is validated against that component's `ComponentSpec.props` schema.

## How apps use it

- Import the UI packages once (populates the registry).
- Author screens as `PageSpec` (JSON files or TS objects) — or, during transition, write TSX using the components directly. Both are supported; schema-driven is the recommended end state.
- Mount `<SchemaUI spec={pageSpec} registry={registry} />`.
- Provide an app handler map for declarative events (navigation, app bus).

## Related

- [ui-library.md](./ui-library.md) — the `ComponentSpec` contract and per-component structure.
- [architecture.md](./architecture.md) — where the renderer sits in the dependency graph.
- [ADR 0008 — Schema-driven UI renderer and spec](./decisions/0008-schema-driven-ui-renderer-and-spec.md)
