import { z } from 'zod';

/**
 * The starter set of icon names supported by the {@link Icon} atom.
 *
 * The TS union gives editor autocomplete; the Zod schema in
 * {@link iconPropsSchema} widens `name` to `z.string().min(1)` so the registry's
 * generic `props` validation does not reject consumer-provided names that the
 * renderer may legitimately forward at runtime (see the substep's variation
 * trigger on `IconName`).
 */
export type IconName = 'check' | 'close' | 'chevron-down' | 'search' | 'plus' | 'info';

/**
 * Size preset of an {@link Icon}. Maps to spacing tokens via CSS
 * (`--space-3`/`--space-4`/`--space-5`) because the theme does not define
 * `--icon-size-*` tokens (see the substep's variation trigger).
 */
export type IconSize = 'sm' | 'md' | 'lg';

/**
 * Props for the {@link Icon} atom.
 */
export interface IconProps {
  /** The icon to render, keyed by {@link IconName}. */
  name: IconName;
  /** Size preset. Defaults to `'md'`. */
  size?: IconSize;
  /**
   * When provided, the icon gets `role="img"` and `aria-label={title}` so it is
   * announced by screen readers. When omitted, the icon is decorative
   * (`aria-hidden="true"`, `focusable="false"`).
   */
  title?: string;
  /** Optional extra class names appended to the icon class list. */
  className?: string;
}

/**
 * Zod schema for {@link IconProps}.
 *
 * `name` uses `z.string().min(1)` (not the `IconName` union) so the registry's
 * generic `props` validation is permissive — the TS union stays for editor
 * autocomplete, the schema accepts any non-empty string (see the substep's
 * variation trigger on `IconName`).
 */
export const iconPropsSchema = z.object({
  name: z.string().min(1),
  size: z.enum(['sm', 'md', 'lg']).optional(),
  title: z.string().optional(),
  className: z.string().optional(),
});
