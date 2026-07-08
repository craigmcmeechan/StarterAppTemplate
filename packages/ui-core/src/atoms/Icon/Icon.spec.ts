import { defineComponentSpec } from '@starter/ui-spec';
import { Icon } from './Icon';
import { iconPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link Icon} atom — the single source of truth
 * for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `icon.css`. The theme lacks
 * `--icon-size-*` tokens, so sizes are derived from `--space-3`/`--space-4`/
 * `--space-5` (captured here as `space.3`/`space.4`/`space.5`). The icon's color
 * is `currentColor` — it renders in the inherited foreground context
 * (`--color-fg`).
 */
export const iconSpec = defineComponentSpec({
  name: 'Icon',
  level: 'atom',
  package: '@starter/ui-core',
  category: 'media',
  summary: 'Renders an SVG icon by name.',
  component: Icon,
  props: iconPropsSchema,
  slots: [],
  events: [],
  defaults: { size: 'md' },
  themeKeys: ['space.3', 'space.4', 'space.5', 'color.fg'],
  version: 1,
});
