/**
 * `@starter/ui-spec` — public API barrel.
 *
 * Re-exports the package's full public surface (pure Zod schemas + inferred
 * types — no React, no UI):
 * - {@link componentSpecSchema}, {@link componentLevelSchema},
 *   {@link ComponentSpec}, {@link ComponentLevel} from `./component-spec`.
 * - {@link pageNodeSchema}, {@link pageSpecSchema}, {@link slotsSchema},
 *   {@link eventHandlerSchema}, {@link bindingSchema}, {@link PageNode},
 *   {@link PageSpec}, {@link EventHandler}, {@link Binding} from `./page-spec`.
 * - {@link defineComponentSpec} from `./define-spec`.
 * - {@link SPEC_FORMAT_VERSION}, {@link semverIshSchema},
 *   {@link specVersionSchema}, {@link resolveSpecVersion}, {@link SpecVersion},
 *   {@link ResolvedSpecVersion} from `./version`.
 *
 * `zod` is declared as a peerDependency: consumers derive prop types via
 * `z.infer` and validate against the exported schemas at runtime, so they must
 * provide a compatible `zod`. See PV-009.
 */

export { componentLevelSchema, componentSpecSchema } from './component-spec';
export type { ComponentLevel, ComponentSpec } from './component-spec';

export {
  bindingSchema,
  eventHandlerSchema,
  pageNodeSchema,
  pageSpecSchema,
  slotsSchema,
} from './page-spec';
export type { Binding, EventHandler, PageNode, PageSpec } from './page-spec';

export { defineComponentSpec } from './define-spec';

export {
  SPEC_FORMAT_VERSION,
  resolveSpecVersion,
  semverIshSchema,
  specVersionSchema,
} from './version';
export type { ResolvedSpecVersion, SpecVersion } from './version';
