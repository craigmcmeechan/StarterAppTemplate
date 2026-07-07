# Phase 03 — ui-renderer · Substep 03.5 — `<SchemaUI spec registry />` + ErrorBoundary

**Status:** not started
**Depends on:** 03.4
**Scope package:** `@starter/ui-renderer`

## Goal

Implement the top-level `<SchemaUI spec registry context />` React component in `packages/ui-renderer/src/SchemaUI.tsx`. It validates the root `PageSpec`, provides a default `registry` prop (falls back to the module-level global registry from `./registry` when omitted), resolves the root node's `on` map via `resolveEventHandlers` (from 03.4) using an app-supplied `context`, and calls `renderNode` (from 03.3) to produce the React tree. It wraps rendering in an `ErrorBoundary` that surfaces validation/render errors (renders a fallback with the error message in dev, a minimal fallback in production) instead of crashing the app. The renderer stays **headless**: it depends only on `@starter/ui-spec` + React, and does NOT import `@starter/ui-core` or `@starter/ui-ribbon`. Tests use **mock components** registered into a fresh/cleared registry (a `Button` mock + a `Card` mock with a slot) rendering a small tree — they do NOT depend on Phase 04/05 being built.

## Files

- `packages/ui-renderer/src/SchemaUI.tsx` — `SchemaUIProps` (`{ spec: PageSpec; registry?: ...; context?: HandlerContext }`), the `SchemaUI` component, and a small `RendererErrorBoundary` (class component) used internally. JSDoc on `SchemaUIProps` and `SchemaUI`.
- `packages/ui-renderer/src/SchemaUI.test.tsx` — Vitest + Testing Library tests rendering a small mock tree; asserts slot composition and that invalid specs surface via the ErrorBoundary fallback rather than crashing.

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-renderer src/ layout: SchemaUI.tsx)
- docs/schema-driven-ui.md  (The renderer: <SchemaUI spec={pageSpec} registry={...} /> — validates root,
  calls renderNode, attaches event handlers; invalid props throw in dev; production applies defaults)
- docs/implementation-plan/phase-03-ui-renderer/03-render-node.md  (renderNode seam)
- docs/implementation-plan/phase-03-ui-renderer/04-event-handlers.md  (resolveEventHandlers + HandlerContext)
- docs/implementation-plan/phase-03-ui-renderer/05-schemaui-component.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-renderer/src/SchemaUI.tsx:
   - `export interface SchemaUIProps { spec: PageSpec; registry?: typeof import('./registry'); context?: HandlerContext; }`.
     (The `registry` prop, when omitted, falls back to the module-level registry from `./registry` — i.e.
     `register`/`lookup`/`validate` use the same global Map. Concretely: if `registry` is provided, use
     its `lookup`/`validate`; otherwise use the default exports from `./registry`.)
   - `export function SchemaUI({ spec, registry, context }: SchemaUIProps): React.ReactElement`:
     a. Wrap the render in an internal `RendererErrorBoundary` (class component) that catches errors
        thrown during render and renders a fallback: in dev, a small element showing the error message
        (e.g. `<div role="alert" data-renderer-error>{message}</div>`); in production, a minimal fallback
        (e.g. null or a generic error placeholder). Use `import.meta.env.DEV` / `process.env.NODE_ENV`
        as appropriate to the Vite setup.
     b. Inside the boundary, resolve the root node's `on` map (if present) via `resolveEventHandlers(spec.on ?? {}, context ?? defaultContext)`
        and call `renderNode(spec, { handlers })` — OR pass the resolved handlers into renderNode via
        the seam established in 03.3. (If renderNode does not yet accept a handlers arg, attach the
        resolved handlers by merging them into the root node's validated props at the SchemaUI level.
        Pick ONE approach and keep it consistent with 03.3; if 03.3 left a different seam, adapt and log.)
     c. Return the rendered React tree.
   - The `RendererErrorBoundary` is internal (not exported) unless tests need it — export it only if a
     test asserts on it directly.
   - JSDoc on `SchemaUIProps` and `SchemaUI`. Keep the renderer HEADLESS: import only from
     `@starter/ui-spec`, `react`, `./registry`, `./render-node`, `./handlers`. Do NOT import
     @starter/ui-core or @starter/ui-ribbon.
2. Create packages/ui-renderer/src/SchemaUI.test.tsx:
   - Use `beforeEach(() => clearRegistry())`.
   - Register mock components:
     - `Button` mock: props `z.object({ label: z.string() })`, renders `<button>{label}</button>`.
     - `Card` mock: props `z.object({ title: z.string() })`, accepts a `body` slot, renders
       `<section data-card><h2>{title}</h2><div data-body>{body}</div></section>`.
   - Render `<SchemaUI spec={ { component: "Card", props: { title: "Hi" }, slots: { body: { component: "Button", props: { label: "Save" } } } } } />`.
     Assert the Card's title and the nested Button's label both appear in the DOM (slot composition).
   - Render an invalid spec (e.g. `component: "Button", props: { label: 123 }`) — assert the
     ErrorBoundary fallback appears (query by the `data-renderer-error` attribute / `role="alert"`)
     instead of crashing the test runner.
   - Render with an explicit `registry` prop (e.g. a fresh isolated registry if `./registry` supports
     it, or simply by registering into the global and passing `registry={getRegistry()}`) and assert it
     renders. (If the global registry is the only option, just assert the default-registry path and log.)
   - (Optional) Render a spec with an `on` map using a mock `context` and assert the handler fires on
     a user event (`@testing-library/user-event` click) — keep this minimal.

Conventions:
- JSDoc on all public functions, types, and React component props (`SchemaUIProps`, `SchemaUI`).
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.
- Tests must use ONLY mock components — do NOT import @starter/ui-core or @starter/ui-ribbon.

When done, run and report results for:
- pnpm -r typecheck
- pnpm vitest run  (for @starter/ui-renderer)
- pnpm lint
- pnpm format:check

Do NOT commit. Return: a bullet diff summary (files created/changed), test results, and any deviation
from the plan with a one-line reason. If you deviated, say so explicitly so the orchestrator can log
a PLANVARIATION.
```

## Test plan

- `pnpm -r typecheck` passes for `@starter/ui-renderer` (SchemaUI.tsx + test typecheck).
- `pnpm vitest run` for `@starter/ui-renderer` passes:
  - `<SchemaUI>` renders a mock `Card` with a `Button` in its `body` slot — both the Card title and the Button label appear in the DOM.
  - `<SchemaUI>` with an invalid root spec (bad props) surfaces the ErrorBoundary fallback (`role="alert"` / `data-renderer-error`) instead of crashing.
  - `<SchemaUI>` with the default registry (omit `registry` prop) renders against the global registry.
  - (Optional) A declarative `on` handler fires on user interaction when a `context` is provided.
- `pnpm lint` passes on `packages/ui-renderer`.
- `pnpm format:check` passes on `packages/ui-renderer`.

## Done criteria

- `SchemaUI.tsx` exists with `SchemaUIProps`, `SchemaUI`, and an internal `RendererErrorBoundary`, all JSDoc'd.
- `SchemaUI.test.tsx` passes and covers slot composition, invalid-spec fallback (ErrorBoundary), default-registry usage, and (optionally) declarative event firing.
- The package does NOT import `@starter/ui-core` or `@starter/ui-ribbon` (headless invariant holds).
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `renderNode` signature from 03.3 may not accept a handlers arg — adapt by merging resolved handlers into the root node's props at the `SchemaUI` level and log.
- The `registry` prop may not be plumbed through `lookup`/`validate` in 03.2 (the registry functions may operate only on the module-level Map) — adapt `SchemaUI` to call the provided registry's functions if available, else fall back to the defaults, and log.
- React ErrorBoundary + `import.meta.env.DEV` may not be available under Vitest's jsdom — use `process.env.NODE_ENV` and log.
- `@testing-library/user-event` may need a specific version setup under jsdom — adapt the event test (or drop it and keep only the structural assertions) and log.
- Phase 02's `PageSpec.on` schema may not include the `EventHandler` variants `SchemaUI` expects — align with the 03.4 handler set and log.
