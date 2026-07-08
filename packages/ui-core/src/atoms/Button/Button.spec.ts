import { defineComponentSpec } from '@starter/ui-spec';
import { Button } from './Button';
import { buttonPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link Button} atom — the single source of truth
 * for its registry entry and (later) its docs.
 *
 * `themeKeys` lists every theme token actually consumed by `button.css`. The
 * theme lacks per-step font-size tokens, so sizes are derived from
 * `--font-size-root` via `calc()` (captured here as `font.size.root`).
 */
export const buttonSpec = defineComponentSpec({
  name: 'Button',
  level: 'atom',
  package: '@starter/ui-core',
  category: 'actions',
  summary: 'Triggers an action.',
  component: Button,
  props: buttonPropsSchema,
  slots: ['children'],
  events: ['onClick', 'onFocus'],
  defaults: { variant: 'primary', size: 'md', loading: false, disabled: false },
  themeKeys: [
    'color.primary',
    'color.on-primary',
    'color.bg',
    'color.fg',
    'color.border',
    'color.muted',
    'radius.button',
    'radius.sm',
    'radius.md',
    'space.1',
    'space.2',
    'space.3',
    'space.4',
    'space.5',
    'font.size.root',
  ],
  version: 1,
});
