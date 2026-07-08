import type { ButtonHTMLAttributes } from 'react';
import { z } from 'zod';

/**
 * Visual style of a {@link Button}.
 *
 * - `primary` — filled with the primary color (high emphasis).
 * - `secondary` — surface background with a border (medium emphasis).
 * - `ghost` — transparent background, reveals on hover (low emphasis).
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

/**
 * Size preset of a {@link Button}.
 *
 * - `sm` — compact padding + smaller font.
 * - `md` — default padding + root font size.
 * - `lg` — generous padding + larger font.
 */
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Props for the {@link Button} atom.
 *
 * Extends the native `<button>` element attributes so callers can spread
 * `onClick`, `type`, `aria-*`, etc. The `variant`, `size`, and `loading` props
 * are atom-specific. `loading` implies `disabled` (see {@link Button}).
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant. Defaults to `'primary'` (see {@link buttonSpec}). */
  variant?: ButtonVariant;
  /** Size preset. Defaults to `'md'`. */
  size?: ButtonSize;
  /**
   * When `true`, renders a spinner and forces `disabled` so clicks cannot
   * fire — `loading` implies `disabled`. Defaults to `false`.
   */
  loading?: boolean;
}

/**
 * Zod schema for {@link ButtonProps}, used by {@link buttonSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `children`, `onClick`, and `onFocus` fields use `z.any().optional()`:
 * React nodes and event handlers are not Zod-serialisable, so they are left
 * opaque. The renderer never needs to introspect them — it forwards them
 * verbatim to the rendered component.
 */
export const buttonPropsSchema = z.object({
  variant: z.enum(['primary', 'secondary', 'ghost']).optional(),
  size: z.enum(['sm', 'md', 'lg']).optional(),
  loading: z.boolean().optional(),
  disabled: z.boolean().optional(),
  type: z.enum(['button', 'submit', 'reset']).optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  children: z.any().optional(),
  /** Click handler — opaque to Zod (functions are not serialisable). */
  onClick: z.any().optional(),
  /** Focus handler — opaque to Zod (functions are not serialisable). */
  onFocus: z.any().optional(),
});
