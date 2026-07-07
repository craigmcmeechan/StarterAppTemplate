# Phase 03 — `@starter/ui-renderer` (registry + `<SchemaUI>` renderer)

**Goal:** Create the `@starter/ui-renderer` package — the headless renderer that turns a `PageSpec` (JSON tree of component instances) into a React tree. It owns the component registry (`register`/`lookup`/`validate`), the `renderNode` algorithm (resolve a component by name from the registry, validate its props against the `ComponentSpec` Zod props schema, recursively fill named slots with child nodes), declarative event-handler resolution (the `on` event map on a `PageSpec` node resolved at render time), and the top-level `<SchemaUI spec={pageSpec} registry={...} />` component that wraps rendering in an ErrorBoundary. By the end of this phase a consumer can `import { register, lookup, renderNode, SchemaUI } from '@starter/ui-renderer'`, register mock components, and render a small `PageSpec` tree to the DOM — with no dependency on any concrete UI component package.

**Depends on:** Phase 02 (`@starter/ui-spec`) — specifically 02.5 for the `ComponentSpec` / `PageSpec` Zod schemas and inferred types that the registry and renderer validate against. Also depends on Phase 00 (Bootstrap) for `@starter/tsconfig`, ESLint flat config, Prettier, and the Vitest base.

**Scope package:** `@starter/ui-renderer` (`packages/ui-renderer`).

## Substeps

| Substep                            | Title                                                                                                 | Status      |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------- |
| [03.1](./01-package-scaffold.md)   | Package scaffold (`@starter/ui-renderer`, tsup ESM+CJS+dts, vitest + jsdom + Testing Library, eslint) | not started |
| [03.2](./02-registry.md)           | Component registry (`register`/`lookup`/`validate`/`clearRegistry`/`getRegistry`)                     | not started |
| [03.3](./03-render-node.md)        | `renderNode(node)` — resolve component, validate props, fill named slots recursively                  | not started |
| [03.4](./04-event-handlers.md)     | Declarative event-handler resolution (`resolveEventHandlers(onMap, context)`)                         | not started |
| [03.5](./05-schemaui-component.md) | `<SchemaUI spec registry />` React component + ErrorBoundary                                          | not started |
| [03.6](./06-barrel-build.md)       | Barrel `index.ts` + `pnpm --filter @starter/ui-renderer build` + typecheck + full vitest              | not started |

## Phase test plan (run after 03.6)

- `pnpm install` succeeds and links `@starter/ui-renderer` into the workspace.
- `pnpm --filter @starter/ui-renderer build` succeeds (tsup emits ESM + CJS + `.d.ts`).
- `pnpm -r typecheck` passes for `@starter/ui-renderer`.
- `pnpm vitest run` for `@starter/ui-renderer` passes:
  - Registry: `register(spec, component)` stores the entry; `lookup(name)` returns it; `lookup` of an unknown name throws; `validate(name, props)` runs the spec's Zod props schema (valid props pass, invalid props throw in dev); duplicate `register` overwrites the prior entry; `clearRegistry()` empties the registry for tests; `getRegistry()` exposes the underlying Map.
  - `renderNode`: resolves `node.component` via the registry, validates `node.props`, and recursively renders `node.slots` (named slot → single child node, or slot → array of child nodes) into the component's slot positions, using mock registered components.
  - Event handlers: `resolveEventHandlers(onMap, context)` turns a declarative `on` map (e.g. `{ onClick: { type: 'navigate', to: '/x' } }`, `{ onClick: { type: 'emit', event: 'save' } }`) into real React event-handler callbacks resolved against an app-supplied handler map; unknown handler types throw in dev.
  - `<SchemaUI>`: renders a small mock tree (a `Button` mock + a `Card` mock with a slot) into the DOM via Testing Library; asserts the expected text content and slot composition appear; invalid root `PageSpec` is surfaced by the ErrorBoundary rather than crashing the test runner.
- `pnpm lint` passes on `packages/ui-renderer`.
- `pnpm format:check` passes on `packages/ui-renderer`.

## Notes

- `@starter/ui-renderer` is **headless**: it depends only on `@starter/ui-spec` + React. It does **NOT** import `@starter/ui-core` or `@starter/ui-ribbon` — those packages self-register their components into the registry when imported by an app. The renderer is decoupled from any concrete component set.
- Tests in this phase use **mock components** registered into a fresh/cleared registry. They do **not** depend on Phase 04 (`ui-core`) or Phase 05 (`ui-ribbon`) being built.
- Per [docs/schema-driven-ui.md](../../schema-driven-ui.md): invalid props throw with a clear message in dev; in production, defaults are applied and invalid props are dropped. The v1 event-handler set is minimal (`navigate`, `emit`) and kept declarative so `PageSpec` stays JSON-serialisable.
- This phase is documentation-only until the orchestrator dispatches sub-agents; these plan files are the source of truth for the sub-agent prompts.
