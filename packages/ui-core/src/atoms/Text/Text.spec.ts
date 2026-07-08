import { defineComponentSpec } from '@starter/ui-spec';
import { Text } from './Text';
import { textPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link Text} atom — the single source of truth
 * for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `text.css`. The theme
 * lacks per-variant `--font-size-*` tokens, `--font-weight-*` tokens, and
 * `--color-fg-muted`, so the six variants derive their sizes from
 * `--font-size-root` via `calc()`, use literal font-weights (the documented
 * exception), and the caption's muted color is derived from `--color-fg` via
 * `color-mix()` (see the substep's variation triggers).
 */
export const textSpec = defineComponentSpec({
  name: 'Text',
  level: 'atom',
  package: '@starter/ui-core',
  category: 'typography',
  summary: 'A typographic primitive.',
  component: Text,
  props: textPropsSchema,
  slots: ['children'],
  events: [],
  defaults: { variant: 'body', as: 'p', align: 'left' },
  themeKeys: ['color.fg', 'font.size.root', 'line.height'],
  version: 1,
});
