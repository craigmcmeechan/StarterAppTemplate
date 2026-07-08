/**
 * Barrel for the `Button` atom.
 *
 * Re-exports the component, its props type, and its `ComponentSpec` so the
 * registry helper (`../../registry.ts`) and the package barrel can import them
 * in one place. Pure re-export; no logic. Per-component folder pattern from
 * `docs/ui-library.md`.
 */
export { Button } from './Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './types';
export { buttonSpec } from './Button.spec';
