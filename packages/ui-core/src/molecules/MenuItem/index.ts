/**
 * Barrel for the `MenuItem` molecule.
 *
 * Re-exports the component, its props type, and its `ComponentSpec`. Pure
 * re-export; no logic. Per-component folder pattern from `docs/ui-library.md`.
 *
 * The composed atoms (`Icon`, `Text`) are NOT re-exported here — the molecule
 * barrel exposes only the molecule's own surface (lower-only rule).
 */
export { MenuItem } from './MenuItem';
export type { MenuItemProps } from './types';
export { menuItemSpec } from './MenuItem.spec';
