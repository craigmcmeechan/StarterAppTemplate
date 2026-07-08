/**
 * Barrel for the `Card` organism.
 *
 * Re-exports the component, its props type, the `CardWidth` union, and its
 * `ComponentSpec`. Pure re-export; no logic. Per-component folder pattern from
 * `docs/ui-library.md`.
 */
export { Card } from './Card';
export type { CardProps, CardWidth } from './types';
export { cardSpec } from './Card.spec';
