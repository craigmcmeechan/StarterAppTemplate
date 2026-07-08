import { defineComponentSpec } from '@starter/ui-spec';
import { Label } from './Label';
import { labelPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link Label} atom — the single source of truth
 * for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `label.css`. The theme
 * lacks `--font-size-sm`, `--font-weight-medium`, and `--color-required`
 * tokens, so the label derives its size from `--font-size-root`, uses literal
 * font-weights (documented exception), and maps `--color-required` to
 * `--color-danger` (see the substep's variation triggers).
 */
export const labelSpec = defineComponentSpec({
  name: 'Label',
  level: 'atom',
  package: '@starter/ui-core',
  category: 'forms',
  summary: 'A label associated to a form control.',
  component: Label,
  props: labelPropsSchema,
  slots: ['children'],
  events: [],
  defaults: { required: false },
  themeKeys: ['color.fg', 'color.danger', 'font.size.root', 'line.height', 'space.1'],
  version: 1,
});
