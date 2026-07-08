import { defineComponentSpec } from '@starter/ui-spec';
import { SplitPane } from './SplitPane';
import { splitPanePropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link SplitPane} template — the single source
 * of truth for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens ACTUALLY consumed by `split-pane.css`,
 * following the 04.2/04.3/04.4-established token-mapping conventions (the theme
 * lacks several tokens the substep's Files section referenced — see the
 * substep's variation triggers):
 * - `space.1` — splitter thickness. Exists directly.
 * - `color.border` — splitter neutral divider. The substep's Files section
 *   referenced the conceptual `color.splitter` (the theme has no
 *   `--color-splitter`); `split-pane.css` maps it to `var(--color-border)`.
 *   Listed as `color.border` (the real consumed token), NOT `color.splitter`.
 * - `color.primary` — splitter hover/focus accent. The substep's Files
 *   section referenced the conceptual `color.splitter.hover` (the theme has no
 *   `--color-splitter-hover`); `split-pane.css` maps it to `var(--color-primary)`.
 *   Listed as `color.primary` (the real consumed token), NOT
 *   `color.splitter.hover`.
 */
export const splitPaneSpec = defineComponentSpec({
  name: 'SplitPane',
  level: 'template',
  package: '@starter/ui-core',
  category: 'layout',
  summary: 'A resizable two-pane layout.',
  component: SplitPane,
  props: splitPanePropsSchema,
  slots: ['start', 'end'],
  events: ['onSplitChange'],
  defaults: { orientation: 'horizontal', initialSplit: 50, min: 0, max: 100 },
  themeKeys: ['space.1', 'color.border', 'color.primary'],
  version: 1,
});
