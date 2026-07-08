/**
 * @file Registry self-registration for `@starter/ui-core`.
 *
 * Implements the "self-registration" contract from `docs/schema-driven-ui.md`
 * and `docs/ui-library.md`: importing `@starter/ui-core` (via `src/index.ts`)
 * triggers {@link registerAll} as a module side effect, which populates
 * `@starter/ui-renderer`'s registry with every component this package exports.
 * An app then renders pages with `<SchemaUI spec={pageSpec} />` against the
 * populated registry.
 *
 * HEADLESS DEPENDENCY: this module imports `register` from
 * `@starter/ui-renderer` (the headless registry) — it does NOT import the
 * renderer's `<SchemaUI>` component, keeping ui-core's coupling to
 * ui-renderer limited to the registry API.
 */

import { register } from '@starter/ui-renderer';
import { Sample, sampleSpec } from './atoms/sample';

/**
 * Registers every `@starter/ui-core` component into `@starter/ui-renderer`'s
 * registry by calling `register(spec, component)` for each.
 *
 * SELF-REGISTRATION INVARIANT: an app `import '@starter/ui-core'` triggers this
 * function as a module side effect (see `src/index.ts`), populating the
 * renderer registry so `<SchemaUI>` can resolve components by name. The
 * registry is a module-level `Map` in `@starter/ui-renderer`; re-importing
 * this package during HMR/tests re-registers (overwriting with a `console.warn`
 * — see `@starter/ui-renderer`'s `register`), so registration is idempotent.
 *
 * Initially registers a single placeholder atom (`Sample`) to prove the
 * pattern. Substep 04.6 finalises this body with imports of every component
 * folder across atoms/molecules/organisms/templates.
 */
export function registerAll(): void {
  register(sampleSpec, Sample);
}
