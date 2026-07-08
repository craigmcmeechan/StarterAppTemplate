import { defineComponentSpec } from '@starter/ui-spec';
import { FormField } from './FormField';
import { formFieldPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link FormField} molecule — the single source
 * of truth for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `form-field.css`. The
 * theme lacks `--color-fg-muted`, so the hint color is derived from `--color-fg`
 * via `color-mix()` (the 04.2 Text caption pattern); `color.fg` is listed (not
 * `color.fg.muted`). `--color-danger` for the error text exists and is listed
 * directly. Spacing uses `--space-1` (the stack gap). The label/input atoms
 * consume their own tokens (declared on their own specs).
 */
export const formFieldSpec = defineComponentSpec({
  name: 'FormField',
  level: 'molecule',
  package: '@starter/ui-core',
  category: 'forms',
  summary: 'A labelled input with optional error.',
  component: FormField,
  props: formFieldPropsSchema,
  slots: [],
  events: ['onChange', 'onFocus', 'onBlur'],
  defaults: { type: 'text', required: false, disabled: false },
  themeKeys: ['space.1', 'color.danger', 'color.fg', 'font.size.root', 'line.height'],
  version: 1,
});
