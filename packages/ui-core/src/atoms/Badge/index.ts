/**
 * Barrel for the `Badge` atom.
 *
 * Re-exports the component, its props type, the {@link BadgeTone} type, and its
 * `ComponentSpec`. Pure re-export; no logic. Per-component folder pattern from
 * `docs/ui-library.md`.
 */
export { Badge } from './Badge';
export type { BadgeProps, BadgeTone } from './types';
export { badgeSpec } from './Badge.spec';
