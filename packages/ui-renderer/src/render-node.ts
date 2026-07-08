/**
 * @file `renderNode` — the per-node rendering algorithm for `@starter/ui-renderer`.
 *
 * Turns one {@link PageSpec} node into a React element by: looking up the
 * component in the registry, validating its static props against the spec's
 * Zod schema, recursively rendering its named slots, and passing the rendered
 * slot children to the component under their slot name as props. This is the
 * recursive core used by `<SchemaUI>` (03.5).
 *
 * HEADLESS INVARIANT: imports only `@starter/ui-spec`, `react`, and
 * `./registry`. No `@starter/ui-core` / `@starter/ui-ribbon`.
 */

import type { PageSpec } from '@starter/ui-spec';
import { createElement, Fragment, type ReactElement, type SyntheticEvent } from 'react';
import { lookup, validate } from './registry';

/**
 * Resolved event handlers keyed by event name. This is the **seam** that
 * `<SchemaUI>` (03.5) will use to pass declarative handlers resolved from
 * `node.on` (see 03.4) into the component. `renderNode` itself does NOT resolve
 * `node.on` — it only merges a caller-supplied `handlers` map into the
 * validated props before rendering.
 *
 * TODO(03.4/03.5): `handlers.ts` resolves `node.on` against an app handler map;
 * `<SchemaUI>` walks the tree, resolves each node's `on`, and passes the
 * result here.
 */
export type ResolvedHandlers = Record<string, (event?: SyntheticEvent) => void>;

/**
 * Renders one {@link PageSpec} node into a React element.
 *
 * Per-node algorithm (see `docs/schema-driven-ui.md` — "The renderer"):
 * 1. **Resolve** — `lookup(node.component)` returns the registry entry
 *    (`{ spec, Component }`); throws `Unknown component "<name>"` if nothing
 *    is registered.
 * 2. **Validate** — `validate(node.component, node.props ?? {})` runs the
 *    spec's Zod `props` schema against the node's static props and returns the
 *    parsed (default-filled) props; throws on invalid props.
 * 3. **Resolve slots** — for each `slotName` in `node.slots`:
 *    - A single {@link PageNode} slot is rendered via `renderNode(slotNode)`
 *      → one `ReactElement`.
 *    - A `PageNode[]` slot is mapped to `renderNode(child)` per child and the
 *      resulting elements are wrapped in a `React.Fragment` (Fragment is
 *      DOM-transparent, so the component receives a single element whose
 *      children render inline — no wrapper DOM node).
 *    - The rendered elements are passed to the component under `slotName` as
 *      a prop (e.g. `slots.body` → `<Component {...props} body={rendered} />`).
 *    Slot children bypass Zod validation (they are React elements, not
 *    serialisable data); only the node's static `props` are schema-validated.
 * 4. **Render** — `React.createElement(entry.Component, { ...validatedProps,
 *    ...slotChildren, ...(handlers ?? {}) })`.
 *
 * `node.on` (event handlers) is NOT handled here. `<SchemaUI>` (03.5) +
 * `handlers.ts` (03.4) resolve `node.on` into concrete functions and pass them
 * via the `handlers` seam, which is merged into the props at render time. The
 * seam is optional so existing callers (and the 03.3 tests) are unaffected.
 *
 * @param node - The {@link PageSpec} node to render (the root of a screen or a
 *   slot child).
 * @param handlers - Optional resolved event handlers to merge into the
 *   component's props (seam for 03.5; `undefined` until then).
 * @returns A React element rendering this node (and its slot subtree).
 * @throws {Error} If `node.component` is unknown (from `lookup`) or
 *   `node.props` fails Zod validation (from `validate`).
 */
export function renderNode(node: PageSpec, handlers?: ResolvedHandlers): ReactElement {
  // 1. Resolve the component from the registry (throws if unknown).
  const entry = lookup(node.component);

  // 2. Validate the node's static props against the spec's Zod schema.
  const validatedProps = validate(node.component, node.props ?? {});

  // 3. Resolve named slots: each slot is a single PageNode or PageNode[].
  const slotChildren: Record<string, ReactElement> = {};
  if (node.slots) {
    for (const [slotName, slotValue] of Object.entries(node.slots)) {
      if (Array.isArray(slotValue)) {
        // Array slot → render each child and wrap in a Fragment so the
        // component receives one element (DOM-transparent: no wrapper node).
        slotChildren[slotName] = createElement(
          Fragment,
          null,
          slotValue.map((child) => renderNode(child, handlers)),
        );
      } else {
        // Single-node slot → render the child directly.
        slotChildren[slotName] = renderNode(slotValue, handlers);
      }
    }
  }

  // 4. Render. The merged props object widens to Record<string, unknown> to
  // satisfy entry.Component's ComponentType<Record<string, unknown>> — slots
  // (ReactElement values) and handlers (function values) are assignable to
  // `unknown`. The cast is the minimal widening the 03.3 variation trigger
  // anticipates; TS would otherwise narrow the literal object type and reject
  // the createElement assignment under strict mode.
  const mergedProps: Record<string, unknown> = {
    ...validatedProps,
    ...slotChildren,
    ...(handlers ?? {}),
  };
  return createElement(entry.Component, mergedProps);
}
