import type { ReactNode } from 'react';
import { z } from 'zod';

/**
 * Typographic variant of a {@link Text} atom. Each variant derives its font
 * size from `--font-size-root` via `calc()` (the theme lacks per-step
 * `--font-size-*` tokens) and its font weight from a literal (the theme lacks
 * `--font-weight-*` tokens; see the substep's variation triggers).
 *
 * - `caption` — smallest, muted, weight 400.
 * - `body` — default body copy, weight 400.
 * - `subtitle` — slightly larger, weight 500.
 * - `title` — section title, weight 500.
 * - `heading` — large heading, weight 700.
 * - `display` — largest display text, weight 700.
 */
export type TextVariant = 'caption' | 'body' | 'subtitle' | 'title' | 'heading' | 'display';

/**
 * The HTML element a {@link Text} atom renders as.
 */
export type TextElement = 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

/**
 * Text alignment of a {@link Text} atom.
 */
export type TextAlign = 'left' | 'center' | 'right';

/**
 * Props for the {@link Text} atom.
 */
export interface TextProps {
  /** Typographic variant. Defaults to `'body'`. */
  variant?: TextVariant;
  /** The HTML element to render. Defaults to `'p'`. */
  as?: TextElement;
  /** Text alignment. Defaults to `'left'`. */
  align?: TextAlign;
  /**
   * The content to render. When both `value` and `children` are provided,
   * `value` is preferred (the schema-driven renderer populates `value`; the
   * `children` slot is a fallback for hand-written TSX). See the substep's
   * variation trigger on `value` vs `children` precedence.
   */
  value?: ReactNode;
  /** Fallback content when `value` is not provided. */
  children?: ReactNode;
  /** Optional extra class names appended to the text class list. */
  className?: string;
}

/**
 * Zod schema for {@link TextProps}, used by {@link textSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `value` and `children` fields use `z.any().optional()`: React nodes are
 * not Zod-serialisable, so they are left opaque. The renderer forwards them
 * verbatim. The renderer populates `value` (it sets props, not children, by
 * default); `children` is a slot fallback for hand-written TSX — see the
 * substep's variation trigger on `value` vs `children` precedence.
 */
export const textPropsSchema = z.object({
  variant: z.enum(['caption', 'body', 'subtitle', 'title', 'heading', 'display']).optional(),
  as: z.enum(['p', 'span', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']).optional(),
  align: z.enum(['left', 'center', 'right']).optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  value: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  children: z.any().optional(),
  className: z.string().optional(),
});
