/**
 * @file `ComponentSpec` Zod schema + inferred types for `@starter/ui-spec`.
 *
 * A `ComponentSpec` describes the contract of one UI component so the
 * schema-driven renderer can resolve, validate, and render it from a
 * `PageSpec`. The shape is defined in
 * [docs/schema-driven-ui.md](../../docs/schema-driven-ui.md) and validated
 * here with Zod. The `props` field is itself a Zod schema — consumer prop
 * types derive via `z.infer<typeof spec.props>`, so the props a component
 * accepts and the props a `PageSpec` may set are guaranteed to match.
 */

import { z } from 'zod';

/**
 * The four component levels used by the catalog and the registry. Matches the
 * atomic-design hierarchy: `atom` → `molecule` → `organism` → `template`.
 */
export const componentLevelSchema = z.enum(['atom', 'molecule', 'organism', 'template']);

/**
 * `component` is intentionally `z.any()` rather than a `z.custom` over
 * `React.ComponentType`: React component types are not Zod-serialisable and
 * pulling `@types/react` into `@starter/ui-spec` would violate the package's
 * "no React, no UI — pure schemas and types" contract. The field is opaque
 * here and is validated structurally by the registry/renderer when a spec is
 * registered. Consumers should pass a `React.ComponentType`.
 */
const componentFieldSchema = z.any();

/**
 * Validates that a value is a Zod schema. A Zod type exposes `safeParse` as a
 * function; this is the structural check used by the registry before it
 * delegates prop validation to the schema. Keeping `props` as a Zod schema
 * (rather than a plain object) lets consumers derive prop types via
 * `z.infer<typeof spec.props>`.
 */
const propsFieldSchema = z.custom<z.ZodType>(
  (v) => !!(v && typeof (v as z.ZodType).safeParse === 'function'),
  {
    message: 'props must be a Zod schema (must expose a `safeParse` function)',
  },
);

/**
 * Zod schema for a per-component {@link ComponentSpec}.
 *
 * Fields mirror docs/schema-driven-ui.md:
 * - `name` — unique registry id (e.g. `"Button"`).
 * - `level` — atomic-design level.
 * - `package` — owning package (e.g. `"@starter/ui-core"`).
 * - `category` — catalog grouping (e.g. `"actions"`).
 * - `summary` — one-line description for docs.
 * - `component` — opaque React component type (see {@link componentFieldSchema}).
 * - `props` — a Zod schema for the component's props (see {@link propsFieldSchema}).
 * - `slots` — named slot children. Defaults to `[]`.
 * - `events` — emitted event names. Defaults to `[]`.
 * - `defaults` — default prop values. Defaults to `{}`.
 * - `themeKeys` — design tokens consumed (docs). Defaults to `[]`.
 * - `version` — spec format version. Defaults to `1`.
 */
export const componentSpecSchema = z.object({
  name: z.string().min(1),
  level: componentLevelSchema,
  package: z.string().min(1),
  category: z.string(),
  summary: z.string(),
  component: componentFieldSchema,
  /** A Zod schema for the component's props; derive types via `z.infer`. */
  props: propsFieldSchema,
  slots: z.array(z.string()).default([]),
  events: z.array(z.string()).default([]),
  defaults: z.record(z.string(), z.unknown()).default({}),
  themeKeys: z.array(z.string()).default([]),
  version: z.number().int().nonnegative().default(1),
});

/**
 * Inferred type of a validated {@link componentSpecSchema}.
 *
 * `component` is typed as `unknown` here (the field is opaque); the
 * registry/renderer narrows it to `React.ComponentType` at registration time.
 */
export type ComponentSpec = z.infer<typeof componentSpecSchema>;

/**
 * Inferred type of {@link componentLevelSchema}: `'atom' | 'molecule' | 'organism' | 'template'`.
 */
export type ComponentLevel = z.infer<typeof componentLevelSchema>;
