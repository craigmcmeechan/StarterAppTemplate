import { defineComponentSpec } from '@starter/ui-spec';
import { Dialog } from './Dialog';
import { dialogPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link Dialog} organism — the single source of
 * truth for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `dialog.css`, using the
 * 04.2/04.3-established token-mapping conventions (the theme lacks several
 * tokens the substep's Files section referenced — see the substep's variation
 * triggers):
 * - `color.fg` — the overlay scrim is derived from `--color-fg` via
 *   `color-mix()` (45%, translucent). Listed as `color.fg`, NOT `color.overlay`.
 * - `color.surface` (panel bg) and `color.border` (panel border) — exist directly.
 * - `shadow.lg` — mapped from `--color-shadow` (the theme lacks it; `dialog.css`
 *   uses `var(--shadow-lg)`). Listed as `shadow.lg`, NOT `color.shadow`.
 * - `radius.lg` — mapped from `--radius-dialog` (the theme lacks it; `dialog.css`
 *   uses `var(--radius-lg)`). Listed as `radius.lg`, NOT `radius.dialog`.
 * - `space.4` — overlay/panel padding + the gap between regions.
 * - `z.modal` — mapped from `--z-dialog` (the theme lacks it; `dialog.css` uses
 *   `var(--z-modal)`, the closest z-index token). Listed as `z.modal`, NOT
 *   `z.dialog`.
 */
export const dialogSpec = defineComponentSpec({
  name: 'Dialog',
  level: 'organism',
  package: '@starter/ui-core',
  category: 'overlays',
  summary: 'An accessible modal dialog.',
  component: Dialog,
  props: dialogPropsSchema,
  slots: ['content'],
  events: ['onClose'],
  defaults: { open: false },
  themeKeys: [
    'color.fg',
    'color.surface',
    'color.border',
    'shadow.lg',
    'radius.lg',
    'space.4',
    'z.modal',
  ],
  version: 1,
});
