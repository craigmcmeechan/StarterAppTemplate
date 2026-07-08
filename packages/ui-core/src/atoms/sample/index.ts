/**
 * Barrel for the `Sample` atom.
 *
 * Re-exports the component, its props type, and its `ComponentSpec` so the
 * registry helper (`../../registry.ts`) can import them in one place. This is
 * the per-component folder pattern from `docs/ui-library.md`.
 */
export { Sample } from './Sample';
export type { SampleProps } from './types';
export { sampleSpec } from './Sample.spec';
