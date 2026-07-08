import { defineComponentSpec } from '@starter/ui-spec';
import { Badge } from './Badge';
import { badgePropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link Badge} atom — the single source of truth
 * for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `badge.css`. The theme
 * lacks per-tone `--color-badge-*` tokens, `--radius-badge`, and
 * `--font-size-xs`, so each tone is derived from the closest semantic token
 * via `color-mix()`, the radius uses `--radius-sm`, and the font size is
 * derived from `--font-size-root` via `calc()` (see the substep's variation
 * triggers).
 */
export const badgeSpec = defineComponentSpec({
  name: 'Badge',
  level: 'atom',
  package: '@starter/ui-core',
  category: 'feedback',
  summary: 'A count or status pill.',
  component: Badge,
  props: badgePropsSchema,
  slots: ['children'],
  events: [],
  defaults: { tone: 'neutral', max: 99 },
  themeKeys: [
    'color.muted',
    'color.fg',
    'color.primary',
    'color.success',
    'color.warning',
    'color.danger',
    'radius.sm',
    'font.size.root',
    'space.1',
    'space.2',
  ],
  version: 1,
});
