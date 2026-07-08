import { defineComponentSpec } from '@starter/ui-spec';
import { PageLayout } from './PageLayout';
import { pageLayoutPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link PageLayout} template — the single source
 * of truth for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `page-layout.css`,
 * following the 04.2/04.3/04.4-established token-mapping conventions (the
 * theme lacks several tokens the substep's Files section referenced — see the
 * substep's variation triggers):
 * - `space.4` — region padding + the grid gap.
 * - `color.border` — header/footer dividers.
 * - `maxwidth.page` — conceptual max-width sizes. The theme defines NO
 *   max-width tokens, so `page-layout.css` uses literal `rem`/`%` values (the
 *   documented exception — a layout constraint, not a design token). Listed
 *   here so the spec documents the intended sizes.
 * - `color.surface` — NOT listed: PageLayout is purely structural and applies
 *   no surface background (the substep's Files section referenced it, but this
 *   structural template does not consume it; see the structural-choice note
 *   in {@link PageLayout}).
 */
export const pageLayoutSpec = defineComponentSpec({
  name: 'PageLayout',
  level: 'template',
  package: '@starter/ui-core',
  category: 'layout',
  summary: 'Page shell with header/main/aside/footer slots.',
  component: PageLayout,
  props: pageLayoutPropsSchema,
  slots: ['header', 'main', 'aside', 'footer'],
  events: [],
  defaults: { maxWidth: 'lg' },
  themeKeys: ['space.4', 'maxwidth.page', 'color.border'],
  version: 1,
});
