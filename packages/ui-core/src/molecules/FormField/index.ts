/**
 * Barrel for the `FormField` molecule.
 *
 * Re-exports the component, its props type, and its `ComponentSpec`. Pure
 * re-export; no logic. Per-component folder pattern from `docs/ui-library.md`.
 *
 * The composed atoms (`Label`, `Input`) are NOT re-exported here — the molecule
 * barrel exposes only the molecule's own surface (lower-only rule).
 */
export { FormField } from './FormField';
export type { FormFieldProps, FormFieldType } from './types';
export { formFieldSpec } from './FormField.spec';
