/**
 * @file `defineComponentSpec()` — typed factory for a validated, frozen {@link ComponentSpec}.
 */

import type { ZodType } from 'zod';
import { componentSpecSchema } from './component-spec';
import type { ComponentSpec } from './component-spec';

/**
 * Validates `input` against {@link componentSpecSchema}, fills defaults, and
 * returns a top-level-frozen, readonly spec. The parsed `props` is typed as
 * `z.ZodType` by the schema; this helper narrows it back to the caller's
 * generic `T` so consumers keep their inferred prop types.
 *
 * Only the top-level object is frozen — nested arrays/objects (`slots`,
 * `events`, `defaults`, `themeKeys`) are NOT deep-frozen. Callers should
 * treat the returned spec as immutable; mutation of nested fields is not
 * prevented at runtime.
 *
 * @typeParam T - The Zod schema describing the component's props. Inferred
 *   prop types flow through `z.infer<T>` so consumers derive types from the
 *   schema they pass in.
 */
export function defineComponentSpec<T extends ZodType>(
  input: Omit<ComponentSpec, 'props'> & { props: T },
): Readonly<ComponentSpec & { props: T }> {
  const parsed = componentSpecSchema.parse(input);
  // The parsed `props` is `z.ZodType`; narrow to the caller's `T`. The cast
  // is safe because `parse` succeeded and `input.props` IS `T`.
  return Object.freeze(parsed) as Readonly<ComponentSpec & { props: T }>;
}
