/**
 * Barrel for the `SplitPane` template.
 *
 * Re-exports the component, its props type, the `SplitPaneOrientation` union,
 * its `ComponentSpec`, and the pure {@link computeSplit} helper. Pure re-export;
 * no logic. Per-component folder pattern from `docs/ui-library.md`.
 *
 * `computeSplit` lives in its own module (`./compute-split`) rather than being
 * exported from `SplitPane.tsx`: the `react-refresh/only-export-components` lint
 * rule requires component files to export only components (exporting a
 * non-component alongside `SplitPane` breaks Fast Refresh). The substep's
 * variation trigger explicitly allows a helper INSIDE the folder, so
 * `compute-split.ts` is a justified 8th file.
 */
export { SplitPane } from './SplitPane';
export { computeSplit } from './compute-split';
export type { SplitPaneProps, SplitPaneOrientation } from './types';
export { splitPaneSpec } from './SplitPane.spec';
