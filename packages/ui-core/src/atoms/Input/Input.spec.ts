import { defineComponentSpec } from '@starter/ui-spec';
import { Input } from './Input';
import { inputPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link Input} atom — the single source of truth
 * for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `input.css`. The theme
 * lacks `--radius-input` and `--color-focus-ring` tokens, so the input uses
 * `--radius-sm` and `--color-primary` respectively (see the substep's variation
 * triggers).
 */
export const inputSpec = defineComponentSpec({
  name: 'Input',
  level: 'atom',
  package: '@starter/ui-core',
  category: 'forms',
  summary: 'Text input field.',
  component: Input,
  props: inputPropsSchema,
  slots: [],
  events: ['onChange', 'onFocus', 'onBlur'],
  defaults: { type: 'text', invalid: false, disabled: false },
  themeKeys: [
    'color.bg',
    'color.fg',
    'color.border',
    'color.muted',
    'color.danger',
    'color.primary',
    'radius.sm',
    'space.2',
    'space.3',
    'font.size.root',
    'line.height',
  ],
  version: 1,
});
