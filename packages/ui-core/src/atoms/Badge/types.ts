import type { ReactNode } from 'react';
import { z } from 'zod';

/**
 * Tone of a {@link Badge}, mapping to semantic color tokens via CSS
 * (`color-mix()` tints over the matching semantic token). The theme does not
 * define per-tone `--color-badge-*` tokens, so each tone is derived from the
 * closest semantic token (see the substep's variation triggers):
 * - `neutral` → `--color-muted` / `--color-fg`
 * - `info` → `--color-primary`
 * - `success` → `--color-success`
 * - `warning` → `--color-warning`
 * - `danger` → `--color-danger`
 */
export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/**
 * Props for the {@link Badge} atom.
 */
export interface BadgeProps {
  /** Tone. Defaults to `'neutral'`. */
  tone?: BadgeTone;
  /**
   * When provided, the badge renders the count (capped at `max`) with
   * `role="status"` and an `aria-label` describing the count. When omitted,
   * the badge renders `children` as a status pill (no `role="status"`).
   */
  count?: number;
  /**
   * The maximum count to display before capping to `{max}+`. Only meaningful
   * when `count` is provided. Defaults to `99`.
   */
  max?: number;
  /** Content rendered when `count` is not provided (status pill mode). */
  children?: ReactNode;
  /** Optional extra class names appended to the badge class list. */
  className?: string;
}

/**
 * Zod schema for {@link BadgeProps}, used by {@link badgeSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `children` field uses `z.any().optional()`: React nodes are not
 * Zod-serialisable, so they are left opaque. The renderer forwards them
 * verbatim.
 */
export const badgePropsSchema = z.object({
  tone: z.enum(['neutral', 'info', 'success', 'warning', 'danger']).optional(),
  count: z.number().int().nonnegative().optional(),
  max: z.number().int().nonnegative().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  children: z.any().optional(),
  className: z.string().optional(),
});
