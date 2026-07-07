# Phase 03 — ui-renderer · Substep 03.3 — `renderNode` (resolve + validate + fill slots)

**Status:** not started
**Depends on:** 03.2
**Scope package:** `@starter/ui-renderer`

## Goal

Implement `renderNode(node: PageSpec): ReactElement` in `packages/ui-renderer/src/render-node.ts`. The algorithm: look up `node.component` in the registry (`lookup`), validate `node.props` against the spec's Zod props schema (`validate`), recursively render `node.slots` (named slot → a single child `PageSpec` node, or slot → array of child `PageSpec` nodes) into the component's slot positions, and return `<spec.Component {...validatedProps} {...slotChildren} />`. Slot children are passed to the component under their slot name as props (e.g. `slots.body` → `<Component {...props} body={rendered body} />`; an array slot passes an array of elements / React fragments). The renderer must not import any concrete UI component — tests register mock components into a fresh/cleared registry.

## Files

- `packages/ui-renderer/src/render-node.ts` — `renderNode(node: PageSpec): ReactElement`. JSDoc on the exported function. Uses `lookup`/`validate` from `./registry`. Recursively renders `node.slots`.
- `packages/ui-renderer/src/render-node.test.tsx` — Vitest + Testing Library tests with mock registered components (a `Button` mock, a `Card` mock with a named slot, a `Box` mock with an array slot).

## Sub-agent prompt

```
You are implementing one substep of a Turborepo + pnpm monorepo.

Read first (source of truth):
- docs/repository-structure.md  (packages/ui-renderer src/ layout: render-node.ts)
- docs/schema-driven-ui.md  (The renderer: <SchemaUI> section — the per-node rendering algorithm:
  1. lookup node.component → ComponentSpec; 2. validate node.props; 3. resolve node.slots recursively;
  4. attach event handlers from node.on (handled in 03.4, NOT here); 5. render <Component {...validated}
  {...slotChildren} />)
- docs/implementation-plan/phase-02-ui-spec/03-page-spec.md  (PageSpec shape: component, props, slots
  where each slot maps to a PageNode or PageNode[])
- docs/implementation-plan/phase-03-ui-renderer/03-render-node.md  (this substep)

Scope (do ONLY this):
1. Create packages/ui-renderer/src/render-node.ts:
   - `export function renderNode(node: PageSpec): React.ReactElement`.
   - Algorithm:
     a. `const entry = lookup(node.component)` — throws if unknown (from 03.2).
     b. `const validatedProps = validate(node.component, node.props ?? {})` — throws on invalid props.
     c. Resolve `node.slots`: for each `slotName` in `node.slots`:
        - If the slot value is a single PageNode, `renderNode(slotNode)` → one ReactElement.
        - If the slot value is an array of PageNodes, map each to `renderNode(child)` and wrap in a
          React.Fragment (or pass as an array) — pass the resulting elements as the slot prop.
        - Pass the rendered slot elements to `<Component {...validatedProps} {...slotChildren} />`
          keyed by `slotName` (e.g. `{ [slotName]: renderedSlotElements }`).
     d. Return `React.createElement(entry.Component, { ...validatedProps, ...slotChildren })`.
   - Do NOT handle `node.on` (event handlers) here — that is 03.4. Leave a clear TODO/JSDoc note that
     event handlers are attached by <SchemaUI>/a later substep, not renderNode itself. (If you need a
     seam, accept an optional `handlers` param that <SchemaUI> will pass in 03.5; default to none.)
   - JSDoc on `renderNode` explaining the per-node algorithm and the slot composition rule.
2. Create packages/ui-renderer/src/render-node.test.tsx:
   - Use `beforeEach(() => clearRegistry())` for isolation.
   - Register a `Button` mock (props `z.object({ label: z.string() })`, renders `<button>{label}</button>`).
     Assert `renderNode({ component: "Button", props: { label: "Save" } })` produces a button with text "Save".
   - Register a `Card` mock with a `body` slot prop (renders `<div data-card><div data-body>{body}</div></div>`).
     Assert `renderNode({ component: "Card", slots: { body: { component: "Button", props: { label: "Hi" } } } })`
     nests the rendered Button inside the Card's body slot.
   - Register a `Box` mock with an `items` array slot (renders `<ul>{items}</ul>` where each item is an `<li>`).
     Assert an array slot renders all children in order.
   - Assert `renderNode({ component: "Unknown" })` throws (registry lookup failure).
   - Assert `renderNode({ component: "Button", props: { label: 123 } })` throws (Zod validation failure).
   - Use `@testing-library/react`'s `render` to mount the returned element and assert text/structure.

Conventions:
- JSDoc on all public functions, types, and React component props.
- Exact package names + folder layout from docs/repository-structure.md.
- TypeScript strict; no `any` without justification.
- Use React.createElement (or JSX) — either is fine; match the existing package style.
- Keep the renderer HEADLESS: import only from `@starter/ui-spec`, `react`, and `./registry`. Do NOT
  import @starter/ui-core or @starter/ui-ribbon.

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

- `pnpm -r typecheck` passes for `@starter/ui-renderer` (render-node.ts + test typecheck).
- `pnpm vitest run` for `@starter/ui-renderer` passes:
  - `renderNode` renders a registered component with validated props (Button → `<button>Save</button>`).
  - `renderNode` fills a single-child named slot (Card `body` slot nests a Button).
  - `renderNode` fills an array slot (Box `items` renders all child nodes in order).
  - `renderNode` throws on an unknown component name.
  - `renderNode` throws on invalid props (Zod validation failure).
- `pnpm lint` passes on `packages/ui-renderer`.
- `pnpm format:check` passes on `packages/ui-renderer`.

## Done criteria

- `render-node.ts` exists with the exported `renderNode` function, JSDoc'd, implementing the per-node algorithm (lookup → validate → resolve slots → createElement).
- `render-node.test.tsx` passes and covers single-node, single-slot, array-slot, unknown-component, and invalid-props cases using mock registered components.
- `pnpm -r typecheck`, `pnpm lint`, and `pnpm format:check` are green for the package.
- No deviation, OR a PLANVARIATIONS entry logged.

## Variation triggers

- The `PageSpec.slots` shape from Phase 02 may have deviated (e.g. slot values always arrays, never a single node) — adapt the single-vs-array branch and log.
- The `ComponentSpec` may not carry a direct `Component` reference (e.g. registry stores a lazy loader) — adapt `renderNode` to await/resolve the loader and log.
- Passing slots as arbitrary-named props may conflict with a component's own prop types in strict TS — use a widening cast at the `createElement` call site and log.
- React Fragment vs array-of-elements for slot arrays may differ in test assertions — pick one and log.
