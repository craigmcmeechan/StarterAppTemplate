/**
 * @file `PageSpec` recursive Zod schema + inferred types for `@starter/ui-spec`.
 *
 * A `PageSpec` is a tree of `PageNode`s describing one app screen. Each node
 * names a registered component (by registry id), sets its props, and may
 * populate named slots with child nodes. The shape is defined in
 * [docs/schema-driven-ui.md](../../docs/schema-driven-ui.md) and validated
 * here with Zod.
 *
 * `props` is a plain `Record<string, unknown>` at the `PageSpec` level — the
 * renderer validates it against the resolved component's `ComponentSpec.props`
 * schema at render time, NOT `PageSpec` itself (a `PageSpec` is data and must
 * not embed component-specific schemas). The recursion uses `z.lazy` so Zod
 * and TypeScript can both represent the self-referential `PageNode` type.
 */

import { z } from 'zod';

/**
 * A declarative v1 event handler. v1 handlers are plain objects with a `type`
 * discriminator plus arbitrary extra fields resolved by the app's handler map
 * (e.g. `{ type: 'navigate', to: '/x' }` or `{ type: 'emit', event: 'save' }`).
 * Kept declarative so a `PageSpec` stays JSON-serialisable — no functions.
 *
 * The `type` field is validated; extra fields are passed through unchecked
 * (`.passthrough()`) because the v1 handler vocabulary is open and app-defined.
 */
export const eventHandlerSchema = z
  .object({
    type: z.string(),
  })
  .passthrough();

/**
 * A declarative data binding (v1 roadmap). Shape only — `{ prop, source }`
 * plus arbitrary extras. Documented but not enforced beyond shape; v1 expects
 * the app to resolve bindings into static props before rendering.
 */
export const bindingSchema = z
  .object({
    prop: z.string(),
    source: z.string(),
  })
  .passthrough();

/** Inferred type of {@link eventHandlerSchema}: a `type` plus open extras. */
export type EventHandler = z.infer<typeof eventHandlerSchema>;

/** Inferred type of {@link bindingSchema}: a `prop`/`source` plus open extras. */
export type Binding = z.infer<typeof bindingSchema>;

/**
 * One node in a `PageSpec` tree. Declared as an `interface` (not a `type`
 * alias) so `z.lazy` can be annotated with `z.ZodType<PageNode>` for the
 * recursion — the annotation breaks the circular type inference that would
 * otherwise make TypeScript unable to resolve the self-referential `slots`.
 */
export interface PageNode {
  /** Registry id of the component to render (e.g. `"PageLayout"`). */
  component: string;
  /** Props for the component; validated against its `ComponentSpec.props`. */
  props?: Record<string, unknown>;
  /** Named slots → child node(s) (a single node or an array of nodes). */
  slots?: Record<string, PageNode | PageNode[]>;
  /** Event handlers, keyed by event name. */
  on?: Record<string, EventHandler>;
  /** Data bindings (v1 roadmap). */
  bind?: Binding[];
}

/**
 * Recursive Zod schema for a {@link PageNode}. `z.lazy` defers the schema
 * definition so the self-reference (`slots` → `pageNodeSchema`) resolves at
 * parse time rather than at module-eval time, keeping both Zod and TypeScript
 * happy with the circular type. The `z.ZodType<PageNode>` annotation is what
 * lets the deferred inner object schema be checked against the interface.
 */
export const pageNodeSchema: z.ZodType<PageNode> = z.lazy(() =>
  z.object({
    component: z.string().min(1),
    props: z.record(z.string(), z.unknown()).optional(),
    slots: z.record(z.string(), z.union([pageNodeSchema, z.array(pageNodeSchema)])).optional(),
    on: z.record(z.string(), eventHandlerSchema).optional(),
    bind: z.array(bindingSchema).optional(),
  }),
);

/**
 * Schema for the `slots` field: a record mapping slot names to either a single
 * {@link pageNodeSchema} or an array of them. Exported so consumers can
 * validate a slot value in isolation. Mirrors the inline `slots` definition in
 * {@link pageNodeSchema}.
 */
export const slotsSchema = z.record(z.string(), z.union([pageNodeSchema, z.array(pageNodeSchema)]));

/** `PageSpec` is the root node of a screen's tree. */
export type PageSpec = PageNode;

/**
 * Alias of {@link pageNodeSchema}; the root of a `PageSpec` tree is itself a
 * `PageNode`, so the page-level schema is the node schema.
 */
export const pageSpecSchema = pageNodeSchema;
