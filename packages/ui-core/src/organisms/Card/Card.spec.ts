import { defineComponentSpec } from '@starter/ui-spec';
import { Card } from './Card';
import { cardPropsSchema } from './types';

/**
 * The `ComponentSpec` for the {@link Card} organism — the single source of
 * truth for its registry entry and (later) its docs.
 *
 * `themeKeys` lists the tokens actually consumed by `card.css`:
 * - `color.surface` (card bg) and `color.border` (card border) — exist directly.
 * - `shadow.md` — mapped from `--color-shadow` (the theme lacks it; `card.css`
 *   uses `var(--shadow-md)`). Listed as `shadow.md`, NOT `color.shadow`.
 * - `radius.lg` — mapped from `--radius-card` (the theme lacks it; `card.css`
 *   uses `var(--radius-lg)`). Listed as `radius.lg`, NOT `radius.card`.
 * - `space.4` — header/body/footer spacing.
 * - `maxwidth.card.sm/md/lg` — conceptual max-width sizes. The theme defines NO
 *   max-width tokens, so `card.css` uses literal `rem` values (the documented
 *   exception — a layout constraint, not a design token). Listed here so the
 *   spec documents the intended sizes; see the substep's variation triggers.
 *   `full` maps to `100%` and is not listed (it is fluid, not a size token).
 */
export const cardSpec = defineComponentSpec({
  name: 'Card',
  level: 'organism',
  package: '@starter/ui-core',
  category: 'containers',
  summary: 'A surface with header/body/footer slots.',
  component: Card,
  props: cardPropsSchema,
  slots: ['header', 'body', 'footer'],
  events: [],
  defaults: { maxWidth: 'md' },
  themeKeys: [
    'color.surface',
    'color.border',
    'shadow.md',
    'radius.lg',
    'space.4',
    'maxwidth.card.sm',
    'maxwidth.card.md',
    'maxwidth.card.lg',
  ],
  version: 1,
});
