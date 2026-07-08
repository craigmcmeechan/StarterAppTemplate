/**
 * `@starter/ui-core` — public API barrel + registry self-registration entry.
 *
 * SELF-REGISTRATION INVARIANT: importing this package populates
 * `@starter/ui-renderer`'s registry. The side-effect import of `./registry`
 * below runs {@link registerAll} at module load time, registering every
 * component this package exports (currently the `Sample` atom; 04.6 expands
 * to all atoms/molecules/organisms/templates). Apps `import '@starter/ui-core'`
 * once to populate the registry, then render with `<SchemaUI spec={pageSpec} />`.
 *
 * Public surface:
 * - {@link registerAll} (re-exported for explicit/programmatic registration).
 * - `Sample`, `sampleSpec` (the placeholder atom; replaced as real atoms land).
 *
 * See `docs/schema-driven-ui.md` for the full flow and `docs/ui-library.md`
 * for the per-component folder pattern.
 */

import './registry';

export { registerAll } from './registry';
export { Sample, type SampleProps, sampleSpec } from './atoms/sample';
