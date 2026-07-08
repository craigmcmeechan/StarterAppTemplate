/**
 * Barrel for the `Text` atom.
 *
 * Re-exports the component, its props type, the variant/element/align types,
 * and its `ComponentSpec`. Pure re-export; no logic. Per-component folder
 * pattern from `docs/ui-library.md`.
 */
export { Text } from './Text';
export type { TextProps, TextVariant, TextElement, TextAlign } from './types';
export { textSpec } from './Text.spec';
