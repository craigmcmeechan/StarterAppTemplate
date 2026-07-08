import { defineComponentSpec } from '@starter/ui-spec';
import { MenuItem } from './MenuItem';
import { menuItemPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link MenuItem} molecule — the single source
 * of truth for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `menu-item.css`. The theme
 * lacks `--color-bg-hover`, `--color-fg-muted`, and `--radius-menu-item`, so:
 * - hover/active background → `--color-muted` (listed as `color.muted`)
 * - shortcut/secondary text → derived from `--color-fg` via `color-mix()`
 *   (listed as `color.fg`, not `color.fg.muted`)
 * - corner radius → `--radius-sm` (listed as `radius.sm`, not `radius.menu.item`)
 * - focus outline → `--color-primary` (listed as `color.primary`)
 * The composed `Icon`/`Text` atoms consume their own tokens (declared on their
 * own specs).
 */
export const menuItemSpec = defineComponentSpec({
  name: 'MenuItem',
  level: 'molecule',
  package: '@starter/ui-core',
  category: 'navigation',
  summary: 'A single menu entry with icon, label, and optional shortcut.',
  component: MenuItem,
  props: menuItemPropsSchema,
  slots: [],
  events: ['onClick', 'onFocus', 'onBlur'],
  defaults: { disabled: false, active: false },
  themeKeys: [
    'space.2',
    'space.3',
    'color.muted',
    'color.fg',
    'color.primary',
    'radius.sm',
    'font.size.root',
    'line.height',
  ],
  version: 1,
});
