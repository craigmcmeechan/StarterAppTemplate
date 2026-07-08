/**
 * Barrel for the `Icon` atom.
 *
 * Re-exports the component, its props type, the {@link IconName} union, the
 * {@link IconSize} type, and its `ComponentSpec`. Pure re-export; no logic.
 * Per-component folder pattern from `docs/ui-library.md`.
 */
export { Icon } from './Icon';
export type { IconProps, IconName, IconSize } from './types';
export { iconSpec } from './Icon.spec';
